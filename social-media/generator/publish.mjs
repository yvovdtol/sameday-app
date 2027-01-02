#!/usr/bin/env node
// Publiceert goedgekeurde content naar Instagram via de officiële API: graph.instagram.com (Instagram-login-token)
// of graph.facebook.com (system-user token uit Meta's Unified Login), zie apiFor().
// VEILIGHEID
// - Standaard een droge run: er gaat niets naar Instagram. Echt publiceren alleen als ALLE drie gelden:
//   1. vlag --live, 2. omgevingsvariabele PUBLISHING_ENABLED=true (GitHub-repovariabele), 3. noodstop uit
//   (content/control.json). Alleen items met status 'approved' en een datum/tijd die bereikt is.
// - Draait alleen in GitHub Actions met de geheimen van de eigenaar; de Social Media Manager-sessie roept
//   deze API nooit zelf aan.
// - Geen dubbele publicaties: status 'publishing' + containerId worden vastgelegd vóór het publiceren; een
//   herhaalde run hervat of slaat over in plaats van opnieuw te posten. 'failed' wordt nooit automatisch herhaald.
// - Media staan alleen tijdens het publiceren openbaar (MEDIA_BASE_URL) en worden daarna verwijderd.
// Zie strategie/AUTOMATISERING.md voor wat geverifieerd is en wat nog getest moet worden (⚠).
// Gebruik: node social-media/generator/publish.mjs [--live] [--now 2026-12-10T15:10:00Z] [--only P01]
//         node social-media/generator/publish.mjs --check-host  (alleen de schrijfrechten op de mediahost testen)
//         node social-media/generator/publish.mjs --verify P06  (proef: dia's klaarzetten bij Instagram, NIET publiceren)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SM_DIR } from './brand.mjs';
import { loadControl, loadQueue, saveQueue } from './queue.mjs';

// Meta-stop: zolang content/meta-freeze.json bestaat, gaat er geen enkele aanroep naar Meta de deur uit.
export const META_FREEZE = join(SM_DIR, 'content/meta-freeze.json');
export function assertMetaAllowed() {
  if (existsSync(META_FREEZE)) throw new Error('Meta-stop actief (social-media/content/meta-freeze.json): geen aanroepen naar Instagram/Facebook/Meta.');
}
const API_VERSION = process.env.IG_API_VERSION ?? 'v23.0'; // ⚠ versie bij eerste test controleren

/**
 * Welke officiële Instagram-API bij het token hoort.
 * - Token begint met "IG": Instagram API with Instagram Login, graph.instagram.com, paden via /me.
 * - Anders (bijv. "EAA…", system-user token uit Meta's Unified Login-configuratie): Instagram Graph API via
 *   graph.facebook.com; /me wordt dan /{IG_USER_ID} (het Instagram-account-ID, repovariabele IG_USER_ID).
 */
export function apiFor(token = '', igUserId = '') {
  if (token.startsWith('IG')) return { base: `https://graph.instagram.com/${API_VERSION}`, path: (p) => p };
  if (!/^\d+$/.test(igUserId)) throw new Error('Dit token hoort bij graph.facebook.com: zet de variabele IG_USER_ID (het Instagram-account-ID, alleen cijfers).');
  return { base: `https://graph.facebook.com/${API_VERSION}`, path: (p) => p.replace(/^\/me(?=\/|$)/, `/${igUserId}`) };
}
const OUT = join(SM_DIR, 'output');
const TMP = join(SM_DIR, 'tmp/publish');

/** Story van de maandcampagne (generator/campaign.mjs): los beeld zonder sticker, mag na goedkeuring automatisch. */
export const isAutoStory = (i) => i.kind === 'story' && /^S\d{6}$/.test(i.id);

/** Eenmalig automatisch: de eigenaar vroeg om dit ene item (bijv. een Reel) op precies deze dag te plaatsen ("autoOnce": "JJJJ-MM-DD" in queue.json). */
export const isAutoOnce = (i, now) => !!i.autoOnce && i.autoOnce === i.date && i.autoOnce === now.toISOString().slice(0, 10);

export function dueItems(queue, now) {
  return Object.values(queue.items)
    .filter((i) => (i.status === 'approved' || i.status === 'publishing') && new Date(`${i.date}T${(i.time ?? '15:00Z').replace('Z', ':00Z')}`) <= now)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** Welke bestanden horen bij een item (feed + eventuele Story). */
export function mediaFor(item) {
  if (isAutoStory(item)) return { image: join(OUT, 'campaign', `${item.date}.png`) };
  const curated = /^[PR]\d+$/.test(item.id);
  if (item.kind === 'reel') {
    const dir = join(OUT, curated ? 'reels' : 'planned', item.id);
    return { video: join(dir, `${item.id}.mp4`), caption: join(dir, 'caption.txt'), cover: join(dir, 'cover.png') };
  }
  const dir = join(OUT, curated ? 'posts' : 'planned', item.id);
  const slides = readdirSync(dir).filter((f) => /^\d\d-.*\.png$/.test(f)).sort().map((f) => join(dir, f));
  const story = curated ? join(OUT, 'stories', `${item.id}-story.png`) : join(dir, `${item.id}-story.png`);
  // Automatische Story zonder sticker alleen als AUTO_STORY=true; standaard plaatst de eigenaar de Story met sticker zelf.
  return { slides, caption: join(dir, 'caption.txt'), alt: join(dir, 'alt.txt'), story: item.story && autoStory && existsSync(story) ? story : null };
}

/** PNG → JPEG (Instagram accepteert voor afbeeldingen alleen JPEG). */
function toJpeg(png) {
  mkdirSync(TMP, { recursive: true });
  const out = join(TMP, png.split('/').slice(-2).join('-').replace(/\.png$/, '.jpg'));
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', png, '-q:v', '2', out]);
  return out;
}

export function makeClient({ token, igUserId = process.env.IG_USER_ID, fetchImpl = fetch, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const api = apiFor(token, igUserId);
  const call = async (method, path, params = {}) => {
    if (fetchImpl === fetch) assertMetaAllowed(); // echte netwerkaanroep: Meta-stop respecteren (tests gebruiken een nep-fetch)
    const url = new URL(api.base + api.path(path));
    const body = new URLSearchParams({ ...params, access_token: token });
    const res = method === 'GET' ? await fetchImpl(`${url}?${body}`) : await fetchImpl(url, { method, body });
    const json = await res.json();
    if (!res.ok || json.error) throw new Error(`${method} ${path}: ${json.error?.message ?? res.status}`);
    return json;
  };
  return {
    call,
    sleep,
    async waitReady(id, tries = 40) {
      for (let k = 0; k < tries; k++) {
        const { status_code } = await call('GET', `/${id}`, { fields: 'status_code' });
        if (status_code === 'FINISHED') return;
        if (status_code === 'ERROR' || status_code === 'EXPIRED') throw new Error(`container ${id}: ${status_code}`);
        await sleep(15000);
      }
      throw new Error(`container ${id}: niet klaar na ${tries} pogingen`);
    },
  };
}

/** Tijdelijke openbare hosting: de workflow zet bestanden klaar via host.put en verwijdert ze met host.remove. */
export function makeHost({ fetchImpl = fetch, base = process.env.MEDIA_BASE_URL, repo = process.env.MEDIA_REPO, token = process.env.MEDIA_REPO_TOKEN, sleep } = {}) {
  const gh = (method, path, body) =>
    fetchImpl(`https://api.github.com/repos/${repo}/contents/${path}`, {
      method, headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body),
    }).then(async (r) => ({ ok: r.ok, status: r.status, json: await r.json().catch(() => ({})) }));
  return {
    async put(file, name) {
      const r = await gh('PUT', `media/${name}`, { message: `tijdelijk: ${name}`, content: readFileSync(file).toString('base64') });
      if (!r.ok) throw new Error(`upload ${name} mislukt (HTTP ${r.status ?? '?'}${r.json?.message ? `: ${r.json.message}` : ''})`);
      const url = `${base.replace(/\/$/, '')}/media/${name}`;
      // Wachten tot de URL openbaar bereikbaar is (GitHub Pages bouwt even).
      for (let k = 0; k < 30; k++) {
        const head = await fetchImpl(url, { method: 'HEAD' }).catch(() => null);
        if (head?.ok) return url;
        await (sleep ?? ((ms) => new Promise((res) => setTimeout(res, ms))))(10000);
      }
      throw new Error(`${url} niet bereikbaar`);
    },
    /** Controle zonder publiceren: zet een klein tekstbestand in de mediarepository en haalt het meteen weer weg. */
    async check() {
      if (!repo || !token) throw new Error('MEDIA_REPO of MEDIA_REPO_TOKEN ontbreekt');
      const name = `check-${Date.now()}.txt`;
      const put = await gh('PUT', `media/${name}`, { message: `controle: ${name}`, content: Buffer.from('SameDay mediahost-controle\n').toString('base64') });
      if (!put.ok) throw new Error(`schrijven in ${repo} mislukt (HTTP ${put.status}${put.json?.message ? `: ${put.json.message}` : ''}). Controleer MEDIA_REPO_TOKEN: alleen ${repo}, Contents: Read and write, niet verlopen.`);
      const del = await gh('DELETE', `media/${name}`, { message: `opruimen: ${name}`, sha: put.json.content.sha });
      if (!del.ok) throw new Error(`opruimen van media/${name} mislukt (HTTP ${del.status}); verwijder het bestand met de hand`);
      return `${repo}: schrijven en opruimen gelukt`;
    },
    async remove(name) {
      const meta = await gh('GET', `media/${name}`);
      if (meta.ok) await gh('DELETE', `media/${name}`, { message: `opruimen: ${name}`, sha: meta.json.sha });
    },
  };
}

/**
 * Poortwachter voor de openbare mediarepository: alleen goedgekeurde items,
 * en alleen bestanden uit social-media/output/ of de tijdelijke JPEG-map.
 */
export function assertUploadable(item, file) {
  if (!['approved', 'publishing'].includes(item.status)) throw new Error(`${item.id}: status ${item.status} – niet goedgekeurd, upload geweigerd`);
  const abs = resolve(file);
  if (![OUT, TMP].some((d) => abs.startsWith(resolve(d) + sep))) throw new Error(`${item.id}: ${file} valt buiten output/ – upload geweigerd`);
  if (!/\.(jpe?g|mp4)$/i.test(abs)) throw new Error(`${item.id}: alleen JPEG of MP4 mag naar de mediahost`);
}

/** Zoekt een feedpost op Instagram terug via de exacte caption; null als hij er niet staat of de vraag mislukt. */
async function findByCaption(client, caption) {
  if (!caption) return null;
  const recent = await client.call('GET', '/me/media', { fields: 'id,caption,permalink,timestamp', limit: '15' }).catch(() => null);
  return recent?.data?.find((x) => (x.caption ?? '').trim() === caption) ?? null;
}

/**
 * media_publish kan een fout geven terwijl de post tóch online komt (P22, 31 december 2026: "Application request
 * limit reached", maar geplaatst). Daarom na een fout eerst kijken, en nooit opnieuw publiceren.
 */
async function publishContainer(item, caption, { client, log }) {
  try {
    return await client.call('POST', '/me/media_publish', { creation_id: item.publish.containerId });
  } catch (e) {
    log(`${item.id}: ${e.message}; controleren of hij toch is geplaatst`);
    let known = false;
    for (let k = 0; k < 4; k++) {
      await client.sleep(60000 * (k + 1)); // steeds langer wachten, ook omdat de limiet voor verzoeken kan spelen
      const state = (await client.call('GET', `/${item.publish.containerId}`, { fields: 'status_code' }).catch(() => null))?.status_code;
      if (state === 'PUBLISHED') {
        const hit = item.kind === 'story' ? null : await findByCaption(client, caption);
        log(`${item.id}: staat toch online`);
        return { id: hit?.id };
      }
      if (state) known = true;
      if (state === 'ERROR' || state === 'EXPIRED') break;
    }
    throw new Error(known ? e.message : `${e.message} (niet kunnen controleren of hij toch online staat; kijk op het profiel)`);
  }
}

/** Feedposts zonder vastgelegd media-id (als mislukt gemeld, of online zonder link) op Instagram terugzoeken; alleen lezen, hooguit 3 dagen terug. */
async function reconcileFailed(queue, { client, now, log }) {
  const since = new Date(now.getTime() - 3 * 864e5).toISOString().slice(0, 10);
  for (const item of Object.values(queue.items)) {
    if (!['failed', 'published'].includes(item.status) || item.kind === 'story' || !item.publish?.containerId || item.publish.mediaId || item.date < since) continue;
    let caption;
    try { caption = readFileSync(mediaFor(item).caption, 'utf8').trim(); } catch { continue; }
    const hit = await findByCaption(client, caption);
    if (!hit) continue;
    Object.assign(item.publish, { mediaId: hit.id, permalink: hit.permalink, publishedAt: hit.timestamp });
    item.status = 'published';
    item.log.push({ at: new Date().toISOString(), by: 'publisher', action: 'published', note: `stond toch online: ${hit.permalink}` });
    log(`${item.id}: stond toch online, status hersteld`);
    saveQueue(queue);
  }
}

async function publishItem(item, { client, host, log }) {
  const m = mediaFor(item);
  const caption = m.caption ? readFileSync(m.caption, 'utf8').trim() : '';
  const uploaded = [];
  const up = async (file) => {
    assertUploadable(item, file);
    const name = `${item.id}-${file.split('/').pop()}`;
    uploaded.push(name);
    return host.put(file, name);
  };
  try {
    item.publish ??= {};
    if (!item.publish.containerId) {
      let creation;
      if (m.image) {
        creation = await client.call('POST', '/me/media', { media_type: 'STORIES', image_url: await up(toJpeg(m.image)) });
      } else if (item.kind === 'reel') {
        // ⚠ muziek uit de Instagram-bibliotheek kan niet via de API.
        const cover = existsSync(m.cover) ? { cover_url: await up(toJpeg(m.cover)) } : {};
        creation = await client.call('POST', '/me/media', { media_type: 'REELS', video_url: await up(m.video), ...cover, caption, share_to_feed: 'true' });
      } else if (m.slides.length === 1) {
        const alt = existsSync(m.alt) ? readFileSync(m.alt, 'utf8').trim() : '';
        creation = await client.call('POST', '/me/media', { image_url: await up(toJpeg(m.slides[0])), caption, ...(alt ? { alt_text: alt } : {}) }); // ⚠ alt_text testen
      } else {
        const children = [];
        for (const s of m.slides.slice(0, 10)) children.push((await client.call('POST', '/me/media', { image_url: await up(toJpeg(s)), is_carousel_item: 'true' })).id);
        for (const c of children) await client.waitReady(c);
        creation = await client.call('POST', '/me/media', { media_type: 'CAROUSEL', children: children.join(','), caption });
      }
      item.publish.containerId = creation.id;
      log(`${item.id}: container ${creation.id}`);
      saveQueueNow();
    }
    await client.waitReady(item.publish.containerId);
    const pub = await publishContainer(item, caption, { client, log });
    item.publish.mediaId = pub.id; // meteen vastleggen: vanaf hier staat de post online
    // De post staat al online; een ontbrekende link mag hem niet op 'failed' zetten.
    const info = pub.id ? await client.call('GET', `/${pub.id}`, { fields: 'permalink,timestamp' }).catch(() => ({})) : {};
    Object.assign(item.publish, { permalink: info.permalink, publishedAt: info.timestamp ?? new Date().toISOString() });
    log(`${item.id}: gepubliceerd ${info.permalink}`);
    // Story los daarna; een mislukte Story maakt de feedpost niet ongedaan.
    if (m.story && !item.publish.storyId) {
      try {
        const sc = await client.call('POST', '/me/media', { media_type: 'STORIES', image_url: await up(toJpeg(m.story)) });
        await client.waitReady(sc.id);
        item.publish.storyId = (await client.call('POST', '/me/media_publish', { creation_id: sc.id })).id;
        log(`${item.id}: Story gepubliceerd`);
      } catch (e) {
        (item.errors ??= []).push({ at: new Date().toISOString(), message: `Story: ${e.message}` });
      }
    }
    return true;
  } finally {
    for (const n of uploaded) await host.remove(n).catch(() => {});
  }
}

/**
 * Proefrun zonder publiceren (besluit eigenaar 12 december 2026): zet de dia's van een goedgekeurde carrousel
 * via de officiële Content Publishing API klaar als container en wacht tot Instagram ze heeft verwerkt.
 * Roept media_publish NIET aan: er verschijnt niets op het account. Instagram laat ongebruikte containers
 * na 24 uur vervallen. De wachtrij verandert niet (geen containerId opgeslagen, status blijft gelijk).
 */
export async function verifyItem(id, { env = process.env, client, host, log = console.log } = {}) {
  const queue = loadQueue();
  const item = queue.items[id];
  if (!item) throw new Error(`${id} staat niet in de wachtrij`);
  if (item.status !== 'approved') throw new Error(`${id}: status ${item.status}; alleen een goedgekeurd, nog niet geplaatst item kan getest worden`);
  if (item.kind !== 'carousel') throw new Error(`${id}: alleen carrousels worden automatisch geplaatst, dus alleen die testen we`);
  if (env.PUBLISHING_ENABLED !== 'true') throw new Error('PUBLISHING_ENABLED staat niet op true');
  if (loadControl().stopped) throw new Error('de noodstop staat aan');
  client ??= makeClient({ token: env.IG_ACCESS_TOKEN });
  host ??= makeHost();
  const m = mediaFor(item);
  const caption = readFileSync(m.caption, 'utf8').trim();
  const lim = await client.call('GET', '/me/content_publishing_limit', { fields: 'quota_usage,config' }).catch(() => null);
  if (lim?.data?.[0]) log(`Publicatielimiet: ${lim.data[0].quota_usage} van ${lim.data[0].config?.quota_total ?? '?'} gebruikt in 24 uur`);
  const uploaded = [];
  try {
    const children = [];
    for (const s of m.slides.slice(0, 10)) {
      const file = toJpeg(s);
      assertUploadable(item, file);
      const name = `${item.id}-proef-${file.split('/').pop()}`;
      uploaded.push(name);
      children.push((await client.call('POST', '/me/media', { image_url: await host.put(file, name), is_carousel_item: 'true' })).id);
      log(`${id}: dia ${children.length} klaargezet`);
    }
    for (const c of children) await client.waitReady(c);
    const creation = await client.call('POST', '/me/media', { media_type: 'CAROUSEL', children: children.join(','), caption });
    await client.waitReady(creation.id);
    log(`${id}: proef geslaagd: ${children.length} dia's en caption door Instagram verwerkt (container ${creation.id}, NIET gepubliceerd; vervalt na 24 uur)`);
    return { ok: true, children: children.length, container: creation.id };
  } finally {
    for (const n of uploaded) await host.remove(n).catch(() => {});
    rmSync(TMP, { recursive: true, force: true });
  }
}

let saveQueueNow = () => {};
let autoStory = false;

export async function run({ live = false, now = new Date(), only = null, env = process.env, client, host, log = console.log } = {}) {
  const queue = loadQueue();
  const control = loadControl();
  const enabled = env.PUBLISHING_ENABLED === 'true';
  autoStory = env.AUTO_STORY === 'true';
  // Reels met "manual": true plaats je zelf in de Instagram-app (bijv. met muziek uit de bibliotheek).
  const specs = ['reels.json', 'planned.json'].flatMap((f) => (existsSync(join(SM_DIR, 'content', f)) ? JSON.parse(readFileSync(join(SM_DIR, 'content', f), 'utf8')).reels ?? [] : []));
  const manual = new Set(specs.filter((r) => r.manual).map((r) => r.id));
  for (const i of dueItems(queue, now)) if (manual.has(i.id)) log(`${i.id}: handmatig te plaatsen (manual), overgeslagen`);
  // Wat automatisch mag (besluit eigenaar 11 december 2026): standaard alleen carrousels. Reels (muziek uit de
  // Instagram-bibliotheek kan niet via de API) en Stories (stickers kunnen niet via de API) blijven handwerk.
  // Repovariabele AUTO_KINDS (bijv. "carousel,reel") verruimt dit. Losse Story-beelden (slot 'story') nooit.
  const kinds = new Set((env.AUTO_KINDS || 'carousel').split(',').map((k) => k.trim()).filter((k) => ['carousel', 'reel', 'image'].includes(k)));
  // Uitzondering: goedgekeurde campagne-Stories (S…), die hebben geen sticker nodig.
  for (const i of dueItems(queue, now)) if (!isAutoStory(i) && !isAutoOnce(i, now) && (i.slot === 'story' || !kinds.has(i.kind))) log(`${i.id}: ${i.slot === 'story' ? 'Story' : i.kind} wordt met de hand geplaatst, overgeslagen`);
  // Te laat (meer dan een dag na de geplande datum)? Dan niet alsnog automatisch: misschien is hij al met de hand geplaatst.
  const lateLimit = new Date(now.getTime() - 36 * 3600 * 1000).toISOString().slice(0, 10);
  for (const i of dueItems(queue, now)) if (i.status === 'approved' && i.date < lateLimit) log(`${i.id}: gepland op ${i.date}, te laat voor automatisch plaatsen; overgeslagen (meld /posted of plan opnieuw)`);
  const due = dueItems(queue, now).filter((i) => (!only || only.includes(i.id)) && !manual.has(i.id) && (isAutoStory(i) || isAutoOnce(i, now) || (i.slot !== 'story' && kinds.has(i.kind))) && (i.status === 'publishing' || i.date >= lateLimit)
      && (!isAutoStory(i) || i.date === now.toISOString().slice(0, 10))) // de vraag van gisteren niet alsnog vandaag
    .sort((a, b) => isAutoStory(a) - isAutoStory(b)); // eerst de feedposts, dan pas de Story
  log(`Te publiceren: ${due.map((i) => i.id).join(', ') || 'niets'} (live=${live}, PUBLISHING_ENABLED=${enabled}, noodstop=${!!control.stopped})`);
  if (!due.length) return { published: [] };
  if (!live || !enabled || control.stopped) {
    for (const i of due) {
      const m = mediaFor(i);
      log(`[droge run] ${i.id} ${i.kind}: ${m.image ?? (i.kind === 'reel' ? m.video : m.slides.length + ' slide(s)')}${m.story ? ' + Story' : ''}`);
    }
    return { published: [], dryRun: true };
  }
  client ??= makeClient({ token: env.IG_ACCESS_TOKEN });
  host ??= makeHost();
  saveQueueNow = () => saveQueue(queue);
  // Limiet van Instagram (aantal posts per 24 uur) eerst opvragen.
  const lim = await client.call('GET', '/me/content_publishing_limit', { fields: 'quota_usage,config' }).catch(() => null);
  const quota = lim?.data?.[0];
  if (quota && quota.quota_usage >= (quota.config?.quota_total ?? 50)) {
    log(`Publicatielimiet bereikt (${quota.quota_usage}); niets gedaan.`);
    return { published: [] };
  }
  await reconcileFailed(queue, { client, now, log });
  const published = [];
  for (const item of due) {
    if (item.publish?.mediaId) { item.status = 'published'; continue; } // al gepubliceerd: nooit opnieuw
    if (item.status === 'publishing' && isAutoStory(item)) {
      // Een Story is niet op caption terug te vinden: vraag Instagram of de container al geplaatst is. Bij twijfel niets doen.
      const state = item.publish?.containerId ? (await client.call('GET', `/${item.publish.containerId}`, { fields: 'status_code' }).catch(() => ({ status_code: 'ONBEKEND' }))).status_code : null;
      if (state && state !== 'FINISHED' && state !== 'IN_PROGRESS') {
        item.status = state === 'PUBLISHED' ? 'published' : 'failed';
        item.log.push({ at: new Date().toISOString(), by: 'publisher', action: item.status, note: `na afgebroken run: container ${state}` });
        saveQueue(queue);
        continue;
      }
    } else if (item.status === 'publishing') {
      // Vorige run brak af: eerst kijken of de post toch al online staat (zelfde caption), dan niet opnieuw.
      const caption = readFileSync(mediaFor(item).caption, 'utf8').trim();
      const recent = await client.call('GET', '/me/media', { fields: 'id,caption,permalink,timestamp', limit: '15' }).catch(() => ({ data: [] }));
      const hit = recent.data?.find((x) => (x.caption ?? '').trim() === caption);
      if (hit) {
        Object.assign((item.publish ??= {}), { mediaId: hit.id, permalink: hit.permalink, publishedAt: hit.timestamp });
        item.status = 'published';
        item.log.push({ at: new Date().toISOString(), by: 'publisher', action: 'published', note: `teruggevonden na afgebroken run: ${hit.permalink}` });
        saveQueue(queue);
        continue;
      }
    }
    if (item.autoOnce && !item.publish?.containerId) {
      // Normaal plaatst de eigenaar dit zelf: eerst zeker weten dat hij er nog niet staat. Lukt de vraag niet, dan niets plaatsen.
      const caption = readFileSync(mediaFor(item).caption, 'utf8').trim();
      const recent = await client.call('GET', '/me/media', { fields: 'id,caption,permalink,timestamp', limit: '15' }).catch(() => null);
      if (!recent?.data) { log(`${item.id}: kon niet controleren of hij al online staat; niets geplaatst`); continue; }
      const hit = recent.data.find((x) => (x.caption ?? '').trim() === caption);
      if (hit) {
        item.publish = { mediaId: hit.id, permalink: hit.permalink, publishedAt: hit.timestamp };
        item.status = 'published';
        item.log.push({ at: new Date().toISOString(), by: 'publisher', action: 'published', note: `stond al online: ${hit.permalink}` });
        log(`${item.id}: stond al online, niet opnieuw geplaatst`);
        saveQueue(queue);
        continue;
      }
    }
    item.status = 'publishing';
    item.log.push({ at: new Date().toISOString(), by: 'publisher', action: 'publishing' });
    saveQueue(queue);
    try {
      await publishItem(item, { client, host, log });
      item.status = 'published';
      item.log.push({ at: new Date().toISOString(), by: 'publisher', action: 'published', note: item.publish.permalink });
      published.push(item.id);
    } catch (e) {
      item.status = 'failed';
      (item.errors ??= []).push({ at: new Date().toISOString(), message: e.message });
      item.log.push({ at: new Date().toISOString(), by: 'publisher', action: 'failed', note: e.message });
      log(`${item.id}: MISLUKT – ${e.message}`);
    }
    saveQueue(queue);
  }
  rmSync(TMP, { recursive: true, force: true });
  return { published };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (existsSync(META_FREEZE)) { console.log('Meta-stop actief (content/meta-freeze.json): niets gedaan.'); process.exit(0); }
  if (process.argv.includes('--check-host')) {
    try { console.log(`Mediahost-controle: ${await makeHost().check()}`); }
    catch (e) { console.log(`Mediahost-controle MISLUKT: ${e.message}`); process.exit(1); }
    process.exit(0);
  }
  if (process.argv.includes('--verify')) {
    const id = process.argv[process.argv.indexOf('--verify') + 1] ?? '';
    if (!/^[A-Za-z0-9]+$/.test(id)) { console.log('Gebruik: --verify <ID>'); process.exit(1); }
    try { await verifyItem(id); }
    catch (e) { console.log(`Proef MISLUKT: ${e.message}`); process.exit(1); }
    process.exit(0);
  }
  const arg = (k) => (process.argv.indexOf(k) > -1 ? process.argv[process.argv.indexOf(k) + 1] : undefined);
  const res = await run({ live: process.argv.includes('--live'), now: arg('--now') ? new Date(arg('--now')) : new Date(), only: arg('--only')?.split(',') });
  if (res.published.length) console.log(`Gepubliceerd: ${res.published.join(', ')}`);
}
