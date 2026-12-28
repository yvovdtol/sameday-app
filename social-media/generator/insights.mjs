#!/usr/bin/env node
// Statistieken en weekrapport. Alleen officiële metrics van de Instagram API (graph.instagram.com).
//   node social-media/generator/insights.mjs collect   → content/insights.json (+ dagelijkse momentopname)
//   node social-media/generator/insights.mjs report    → rapporten/<jaar>-W<week>.md
// 'collect' draait alleen in GitHub Actions met IG_ACCESS_TOKEN; 'report' werkt offline op de opgeslagen cijfers.
// ⚠ Metricnamen volgen de documentatie van 2025 (views, reach, likes, comments, saved, shares,
//    total_interactions, ig_reels_avg_watch_time); 'impressions' en 'plays' zijn vervallen. Bij de eerste
//    echte run controleren; onbekende metrics worden overgeslagen en gemeld, niet geraden.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SM_DIR } from './brand.mjs';
import { makeClient, META_FREEZE } from './publish.mjs';
import { loadQueue, MIN_STOCK_DAYS, stockDays } from './queue.mjs';

const FILE = join(SM_DIR, 'content/insights.json');
const SNAP = join(SM_DIR, 'content/insights-history.json');
const POST_METRICS = ['views', 'reach', 'likes', 'comments', 'saved', 'shares', 'total_interactions'];
const REEL_EXTRA = ['ig_reels_avg_watch_time'];

export async function collect({ client = makeClient({ token: process.env.IG_ACCESS_TOKEN }), log = console.log } = {}) {
  const queue = loadQueue();
  const account = await client.call('GET', '/me', { fields: 'username,followers_count,follows_count,media_count' });
  const media = {};
  const skipped = new Set();
  for (const it of Object.values(queue.items).filter((i) => i.status === 'published' && i.publish?.mediaId && i.kind !== 'story')) { // Story-cijfers zijn maar 24 uur op te vragen
    const metrics = it.kind === 'reel' ? [...POST_METRICS, ...REEL_EXTRA] : POST_METRICS;
    const values = {};
    for (const m of metrics) {
      try {
        const r = await client.call('GET', `/${it.publish.mediaId}/insights`, { metric: m });
        values[m] = r.data?.[0]?.values?.[0]?.value ?? r.data?.[0]?.total_value?.value ?? null;
      } catch {
        skipped.add(m);
      }
    }
    media[it.id] = { date: it.date, time: it.time, kind: it.kind, permalink: it.publish.permalink, ...values };
  }
  if (skipped.size) log(`Overgeslagen metrics (niet beschikbaar): ${[...skipped].join(', ')}`);
  const data = { updated: new Date().toISOString(), account: { followers: account.followers_count, posts: account.media_count }, media };
  writeFileSync(FILE, JSON.stringify(data, null, 2) + '\n');
  const hist = existsSync(SNAP) ? JSON.parse(readFileSync(SNAP, 'utf8')) : { days: [] };
  const today = data.updated.slice(0, 10);
  hist.days = hist.days.filter((d) => d.date !== today);
  hist.days.push({ date: today, followers: account.followers_count, posts: account.media_count });
  // Accountcijfers per dag (gisteren, een volledige dag), onder account_days. Elk cijfer los: wat Instagram niet geeft, ontbreekt.
  const end = Date.parse(`${today}T00:00:00Z`) / 1000;
  const measured = new Date((end - 86400) * 1000).toISOString().slice(0, 10);
  const day = {};
  const accountMetric = async (metric, params, put) => {
    try {
      const r = await client.call('GET', '/me/insights', { metric, period: 'day', metric_type: 'total_value', since: String(end - 86400), until: String(end), ...params });
      put(r.data?.[0]?.total_value);
    } catch (e) {
      log(`Accountcijfer ${metric} niet beschikbaar: ${e.message}`);
    }
  };
  for (const m of ['reach', 'views', 'profile_views', 'profile_links_taps']) await accountMetric(m, {}, (v) => { if (v?.value != null) day[m] = v.value; });
  await accountMetric('reach', { breakdown: 'follow_type' }, (v) => {
    const hit = v?.breakdowns?.[0]?.results?.find((x) => x.dimension_values?.[0] === 'NON_FOLLOWER');
    if (hit) day.reach_non_followers = hit.value;
  });
  if (Object.keys(day).length) hist.account_days = { ...hist.account_days, [measured]: day };
  writeFileSync(SNAP, JSON.stringify(hist, null, 2) + '\n');
  log(`Statistieken bijgewerkt: ${account.followers_count} volgers, ${Object.keys(media).length} posts gemeten`);
  return data;
}

function isoWeek(d) {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  t.setUTCDate(t.getUTCDate() + 4 - (t.getUTCDay() || 7));
  const y = t.getUTCFullYear();
  return [y, Math.ceil(((t - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7)];
}

export function report({ now = new Date() } = {}) {
  if (!existsSync(FILE)) return null;
  const ins = JSON.parse(readFileSync(FILE, 'utf8'));
  const hist = existsSync(SNAP) ? JSON.parse(readFileSync(SNAP, 'utf8')).days : [];
  const specs = new Map();
  for (const f of ['posts.json', 'reels.json', 'planned.json']) {
    const p = join(SM_DIR, 'content', f);
    if (!existsSync(p)) continue;
    const j = JSON.parse(readFileSync(p, 'utf8'));
    for (const x of [...(j.posts ?? []), ...(j.reels ?? [])]) specs.set(x.id, x);
  }
  const from = new Date(now.getTime() - 7 * 86400000).toISOString().slice(0, 10);
  const week = Object.entries(ins.media).filter(([, m]) => m.date >= from).map(([id, m]) => ({ id, ...m, pillar: specs.get(id)?.pillar, format: specs.get(id)?.formatName ?? specs.get(id)?.format ?? m.kind }));
  const sum = (k) => week.reduce((a, m) => a + (m[k] ?? 0), 0);
  const f0 = hist.find((d) => d.date >= from)?.followers;
  const f1 = hist.at(-1)?.followers;
  const score = (m) => (m.saved ?? 0) * 3 + (m.shares ?? 0) * 3 + (m.comments ?? 0) * 2 + (m.likes ?? 0);
  const group = (key) => {
    const g = {};
    for (const m of week) (g[m[key] ?? 'onbekend'] ??= []).push(m);
    return Object.entries(g).map(([k, v]) => [k, v.length, Math.round(v.reduce((a, m) => a + score(m), 0) / v.length), Math.round(v.reduce((a, m) => a + (m.reach ?? 0), 0) / v.length)]).sort((a, b) => b[2] - a[2]);
  };
  const byTime = group('time');
  const reels = week.filter((m) => m.kind === 'reel');
  const top = [...week].sort((a, b) => score(b) - score(a)).slice(0, 3);
  const [y, w] = isoWeek(now);
  const tips = [];
  const fmt = group('format');
  if (fmt.length > 1) tips.push(`Meer van '${fmt[0][0]}' (hoogste interactiescore ${fmt[0][2]}); '${fmt.at(-1)[0]}' scoorde het laagst. De planner kan de mix hierop bijstellen (CONFIG.mix/formats), binnen de huisstijl.`);
  if (reels.length && sum('reach') && reels.reduce((a, m) => a + (m.reach ?? 0), 0) / reels.length > sum('reach') / week.length) tips.push('Reels bereiken gemiddeld meer mensen dan posts: overweeg een derde Reel per week.');
  if (sum('saved') < sum('likes') / 20) tips.push('Weinig bewaringen: maak de oproep om te bewaren concreter ("Save this for Sunday dinner").');
  const stock = stockDays(loadQueue().items, now.toISOString().slice(0, 10));
  if (stock < MIN_STOCK_DAYS) tips.unshift(`ACTIE: goedgekeurde voorraad is ${stock} dag(en); minimum is ${MIN_STOCK_DAYS}. Beoordeel de openstaande items op de beheerpagina.`);
  if (!tips.length) tips.push('Nog te weinig gegevens voor een betrouwbare conclusie; na drie weken met cijfers worden de adviezen specifieker.');
  const md = `# Weekrapport Instagram ${y}-W${String(w).padStart(2, '0')}

Periode: ${from} t/m ${now.toISOString().slice(0, 10)} · bron: Instagram API (officiële metrics) · bijgewerkt ${ins.updated}

## Kerncijfers

| | Deze week |
|---|---|
| Volgers | ${f1 ?? '–'}${f0 != null && f1 != null ? ` (${f1 - f0 >= 0 ? '+' : ''}${f1 - f0})` : ''} |
| Posts en Reels | ${week.length} |
| Bereik (som) | ${sum('reach')} |
| Weergaven | ${sum('views')} |
| Likes | ${sum('likes')} |
| Reacties | ${sum('comments')} |
| Bewaard | ${sum('saved')} |
| Gedeeld | ${sum('shares')} |
| Goedgekeurde voorraad | ${stock} dagen (minimum ${MIN_STOCK_DAYS}) |

## Beste posts

${top.map((m, i) => `${i + 1}. ${m.id} (${m.format}, ${m.pillar ?? '–'}): bereik ${m.reach ?? '–'}, bewaard ${m.saved ?? '–'}, gedeeld ${m.shares ?? '–'}, reacties ${m.comments ?? '–'} ${m.permalink ? `– ${m.permalink}` : ''}`).join('\n') || 'Nog geen posts deze week.'}

## Reels

${reels.map((m) => `- ${m.id}: weergaven ${m.views ?? '–'}, bereik ${m.reach ?? '–'}, gem. kijktijd ${m.ig_reels_avg_watch_time != null ? Math.round(m.ig_reels_avg_watch_time / 1000) + ' s' : '–'}`).join('\n') || 'Geen Reels deze week.'}

## Formats en pijlers (gemiddelde interactiescore = 3×bewaard + 3×gedeeld + 2×reacties + likes)

| Format | Aantal | Score | Bereik |
|---|---|---|---|
${fmt.map((r) => `| ${r.join(' | ')} |`).join('\n')}

| Pijler | Aantal | Score | Bereik |
|---|---|---|---|
${group('pillar').map((r) => `| ${r.join(' | ')} |`).join('\n')}

## Tijdstippen

${byTime.map(([t, n, s]) => `- ${t}: ${n} post(s), score ${s}`).join('\n') || '–'}

## Verbeterpunten

${tips.map((t) => `- ${t}`).join('\n')}
`;
  mkdirSync(join(SM_DIR, 'rapporten'), { recursive: true });
  const file = join(SM_DIR, 'rapporten', `${y}-W${String(w).padStart(2, '0')}.md`);
  writeFileSync(file, md);
  return file;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const cmd = process.argv[2];
  if (cmd === 'collect' && existsSync(META_FREEZE)) console.log('Meta-stop actief (content/meta-freeze.json): geen statistieken opgehaald.');
  else if (cmd === 'collect') await collect();
  else if (cmd === 'report') console.log(report() ?? 'Nog geen statistieken (content/insights.json ontbreekt).');
  else console.log('Gebruik: insights.mjs collect | report');
}
