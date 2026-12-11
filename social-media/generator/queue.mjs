#!/usr/bin/env node
// Wachtrij en goedkeuring: content/queue.json is de enige bron voor de status van elk item.
// Statussen:
//   pending     voorstel, wacht op beoordeling (standaard)
//   approved    goedgekeurd door de eigenaar; mag gepubliceerd worden op/na de datum (als publiceren aan staat)
//   rejected    afgewezen; concept wordt niet hergebruikt, de datum komt vrij
//   regenerate  opnieuw maken; de planner vervangt het door een nieuw concept (status wordt 'replaced')
//   replaced / expired   vervangen of verlopen (nooit goedgekeurd); alleen nog in de geschiedenis
//   publishing  publicatie gestart (voorkomt dubbel publiceren bij een herhaalde run)
//   published   gepubliceerd; mediaId en permalink staan in 'publish'
//   failed      publicatie mislukt; fout in 'errors'; wordt niet automatisch opnieuw geprobeerd
// Commando's (alleen van de eigenaar, via een GitHub-issue of lokaal):
//   /approve P01 A261212 ...   /approve all            /approve until 2026-12-24
//   /reject A261213 reden       /regenerate A261214     /stop  /resume  (noodstop voor publiceren)
//   /posted P01 [2026-12-11] [link]        (eigenaar heeft een goedgekeurd item zelf handmatig geplaatst: nooit meer automatisch)
// Gebruik lokaal: node social-media/generator/queue.mjs "/approve P01 P02" [--by naam]
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SM_DIR } from './brand.mjs';

// SM_STATE_DIR: alleen voor tests (eigen kopie van queue/control).
const STATE = process.env.SM_STATE_DIR ?? join(SM_DIR, 'content');
const FILE = join(STATE, 'queue.json');
const CONTROL = join(STATE, 'control.json');
export const LIVE = new Set(['pending', 'approved', 'publishing', 'published', 'failed']);
export const LOCKED = new Set(['approved', 'publishing', 'published']);
const DECIDABLE = new Set(['pending', 'approved', 'failed']);

export function loadQueue() {
  const data = existsSync(FILE) ? JSON.parse(readFileSync(FILE, 'utf8')) : { items: {} };
  const q = {
    items: data.items,
    add(entry) {
      const it = { status: 'pending', log: [], ...entry };
      it.log.push({ at: new Date().toISOString(), by: 'planner', action: 'planned', note: it.date });
      this.items[it.id] = it;
      return it;
    },
    set(id, status, by, note = '') {
      const it = this.items[id];
      if (!it) throw new Error(`Onbekend item ${id}`);
      it.status = status;
      it.log.push({ at: new Date().toISOString(), by, action: status, ...(note ? { note } : {}) });
      return it;
    },
  };
  return q;
}
export function saveQueue(q) {
  const items = Object.fromEntries(Object.entries(q.items).sort(([, a], [, b]) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id)));
  writeFileSync(FILE, JSON.stringify({ $comment: 'Status per item. Alleen wijzigen via generator/queue.mjs (of de review-workflow). Zie de uitleg bovenaan queue.mjs.', items }, null, 2) + '\n');
}

/** Datum in Amsterdam (de eigenaar plaatst vanuit Nederland). */
export const amsterdamToday = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' }).format(new Date());

export function loadControl() {
  return existsSync(CONTROL) ? JSON.parse(readFileSync(CONTROL, 'utf8')) : { stopped: false };
}
export function saveControl(c) {
  writeFileSync(CONTROL, JSON.stringify(c, null, 2) + '\n');
}

/** Voert commando's uit (één per regel). Geeft een verslag terug; onbekende ids worden gemeld, niet geraden. */
export function applyCommands(text, by) {
  const q = loadQueue();
  const control = loadControl();
  const report = [];
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    const m = line.match(/^\/(approve|reject|regenerate|stop|resume|posted)\b\s*(.*)$/i);
    if (!m) continue;
    const cmd = m[1].toLowerCase();
    const rest = m[2].trim();
    if (cmd === 'stop' || cmd === 'resume') {
      control.stopped = cmd === 'stop';
      control.log = [...(control.log ?? []), { at: new Date().toISOString(), by, action: cmd, note: rest }];
      report.push(cmd === 'stop' ? 'Noodstop AAN: er wordt niets gepubliceerd tot /resume.' : 'Noodstop UIT (publiceren gebeurt alleen als PUBLISHING_ENABLED ook aan staat).');
      continue;
    }
    if (cmd === 'posted') {
      const [id, ...more] = rest.split(/\s+/).filter(Boolean);
      const on = /^\d{4}-\d{2}-\d{2}$/.test(more[0] ?? '') ? more.shift() : amsterdamToday();
      const it = q.items[id];
      if (!it) { report.push(`${id || '?'}: onbekend, niets gedaan`); continue; }
      if (it.status !== 'approved') { report.push(`${id}: status is '${it.status}'; alleen goedgekeurde items kunnen als handmatig geplaatst worden gemeld`); continue; }
      q.set(id, 'published', by, ['handmatig geplaatst', ...more].join(' '));
      it.manual = true;
      it.date = on; // de echte plaatsingsdatum: zo blijft de kalender kloppen
      report.push(`${id} (${it.date}): gepubliceerd (handmatig), wordt nooit automatisch geplaatst`);
      continue;
    }
    let ids;
    let note = '';
    if (cmd === 'approve' && /^all$/i.test(rest)) ids = Object.values(q.items).filter((i) => i.status === 'pending').map((i) => i.id);
    else if (cmd === 'approve' && /^until\s+\d{4}-\d{2}-\d{2}$/i.test(rest)) {
      const until = rest.split(/\s+/)[1];
      ids = Object.values(q.items).filter((i) => i.status === 'pending' && i.date <= until).map((i) => i.id);
    } else if (cmd === 'reject') {
      const [id, ...why] = rest.split(/\s+/);
      ids = [id];
      note = why.join(' ');
    } else ids = rest.split(/[\s,]+/).filter(Boolean);
    for (const id of ids) {
      const it = q.items[id];
      if (!it) { report.push(`${id}: onbekend, niets gedaan`); continue; }
      if (!DECIDABLE.has(it.status)) { report.push(`${id}: status is '${it.status}', niets gedaan`); continue; }
      const status = { approve: 'approved', reject: 'rejected', regenerate: 'regenerate' }[cmd];
      q.set(id, status, by, note);
      if (status === 'approved') it.approvedBy = by;
      report.push(`${id} (${it.date}): ${status}${note ? ` (${note})` : ''}`);
    }
  }
  saveQueue(q);
  saveControl(control);
  return report;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const byIdx = process.argv.indexOf('--by');
  const by = byIdx > -1 ? process.argv[byIdx + 1] : 'eigenaar (lokaal)';
  const text = process.argv[2] === '-' ? readFileSync(0, 'utf8') : process.argv[2] ?? '';
  const report = applyCommands(text, by);
  console.log(report.length ? report.join('\n') : 'Geen commando’s gevonden.');
}

/** Minimale voorraad goedgekeurde content (besluit eigenaar 9 december 2026). */
export const MIN_STOCK_DAYS = 14;

/**
 * Aantal aaneengesloten kalenderdagen vanaf `today` (YYYY-MM-DD) waarvoor al
 * goedgekeurde content klaarstaat. De eerste dag zonder goedgekeurd item stopt de telling.
 */
export function stockDays(items, today = new Date().toISOString().slice(0, 10)) {
  const days = new Set(Object.values(items).filter((i) => ['approved', 'publishing'].includes(i.status)).map((i) => i.date));
  let n = 0;
  const d = new Date(`${today}T00:00:00Z`);
  while (days.has(d.toISOString().slice(0, 10))) { n++; d.setUTCDate(d.getUTCDate() + 1); }
  return n;
}
