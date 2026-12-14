#!/usr/bin/env node
// Carrousel voor het PERSOONLIJKE Instagram-account van de makers (niet @sameday_app): oproep voor Android-testers.
// Nederlands, Brand Kit, alleen functies die als beschikbaar staan in docs/APP-FUNCTIONALITEITEN.md. Geen downloadlink.
// Gebruik: node social-media/persoonlijk/testoproep.mjs  → social-media/output/persoonlijk/testoproep/
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { doodle, icon, logo, SM_DIR, tokens } from '../generator/brand.mjs';
import { bg, brandRow, esc, FORMATS, iconBlob, page } from '../generator/templates.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const OUT = join(SM_DIR, 'output/persoonlijk/testoproep');

const accent = 'terracotta';
const story = (ic, overline, title, body, acc = accent) => (pager) => ({
  html: `${brandRow(pager)}
  <div class="middle" style="gap:22px">
    ${iconBlob(ic, acc, 112)}
    <div class="overline">${esc(overline)}</div>
    <div class="q" style="font-size:40px; line-height:46px">${esc(title)}</div>
    <div class="body">${body.map(esc).join('<br><br>')}</div>
  </div>
  <div class="foot"><span></span>${doodle('Squiggle', 0.6)}</div>`,
});

const row = (ic, t, acc = 'rose') =>
  `<div style="display:flex; gap:18px; align-items:center"><div style="flex:none; display:flex">${iconBlob(ic, acc, 64)}</div><div class="body" style="margin:0">${esc(t)}</div></div>`;

const SLIDES = [
  (pager) => ({
    style: bg(accent + 'Soft'),
    html: `${brandRow(pager)}
    <div class="middle" style="gap:22px">
      <div class="overline">Gezocht: testers</div>
      <div class="q" style="font-size:56px; line-height:62px; letter-spacing:-0.8px">Wie wil onze app uitproberen?</div>
      ${doodle('Squiggle', 0.95)}
    </div>
    <div class="foot" style="align-items:flex-end">
      <div>${doodle('StarScatter', 1.8)}</div>
      <span class="label" style="display:flex; align-items:center; gap:6px">Swipe ${icon('arrowRight', 22, 'line')}</span>
    </div>`,
  }),
  story('star', 'Zo begon het', 'Elke avond bespreken we onze hoogtepunten aan tafel', [
    'Thuis vertellen we aan tafel altijd wat het leukste moment van de dag was. Daaruit ontstond het idee voor SameDay.',
    'Eén vraag aan tafel, en later lees je terug wat iedereen toen zei.',
  ], 'ochre'),
  (pager) => ({
    html: `${brandRow(pager)}
    <div class="middle" style="gap:20px">
      <div class="overline">Wat we zoeken</div>
      <div class="q" style="font-size:36px; line-height:42px">Gezinnen en stellen die eerlijk willen zeggen wat ze ervan vinden</div>
      ${row('chat', 'Werkt de app fijn?')}
      ${row('palette', 'Hoe vind je hem eruitzien?')}
      ${row('idea', 'Wat mis je, en wat is overbodig?')}
    </div>
    <div class="foot"><span></span>${doodle('SparkleCluster', 0.7)}</div>`,
  }),
  (pager) => ({
    style: bg(accent + 'Soft'),
    html: `${brandRow(pager)}
    <div class="middle center" style="gap:18px">
      ${logo('mark-on-light', { width: 92 })}
      <div class="q" style="font-size:44px; line-height:50px">Doe je mee?</div>
      <div class="body" style="max-width:420px">Laat je e-mailadres achter in onze Story. Deze week krijg je een uitnodiging om te testen.</div>
      <div class="label" style="font-size:18px; color:var(--sd-color-ink); max-width:420px">Voor nu alleen op Android. Aan de iPhone-versie werken we, die duurt nog iets langer.</div>
      ${doodle('HeartTrail', 0.7)}
    </div>
    <div class="foot" style="justify-content:center"><span class="italic" style="font-size:17px; color:var(--sd-color-inkSoft)">${esc(tokens.slogan)}</span></div>`,
  }),
];

const CAPTION = `Wie wil onze app uitproberen?

Thuis bespreken we aan tafel altijd onze hoogtepunten van de dag. Daaruit is het idee voor SameDay ontstaan: één vraag aan tafel, en later lees je terug wat iedereen toen zei.

Nu zoeken we gezinnen en stellen die de app echt willen uitproberen en ons eerlijk vertellen wat ze ervan vinden. Werkt hij fijn? Hoe vind je hem eruitzien? Wat mis je, en wat vind je juist overbodig?

Laat je e-mailadres achter in onze Story, dan krijg je deze week een uitnodiging.

Voor nu alleen op Android. Aan de iPhone-versie werken we ook, die duurt nog iets langer.

Volg SameDay ook op @sameday_app`;

const ALT = 'Vier dia\'s in de huisstijl van SameDay: wie wil onze app uitproberen, hoe het idee ontstond uit hoogtepunten aan tafel, welke feedback we zoeken, en een oproep om je e-mailadres in de Story achter te laten. Voor nu alleen Android.';

rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const f = FORMATS.feed;
const p = await browser.newPage({ viewport: { width: f.width, height: f.height }, deviceScaleFactor: f.scale });
for (const [i, make] of SLIDES.entries()) {
  await p.setContent(page({ format: 'feed', ...make(i > 0 ? `${i + 1} / ${SLIDES.length}` : null) }), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.locator('.card').screenshot({ path: join(OUT, `${String(i + 1).padStart(2, '0')}.png`) });
}
await browser.close();
writeFileSync(join(OUT, 'caption.txt'), CAPTION + '\n');
writeFileSync(join(OUT, 'alt.txt'), ALT + '\n');
console.log(`${SLIDES.length} dia's → ${OUT}`);
