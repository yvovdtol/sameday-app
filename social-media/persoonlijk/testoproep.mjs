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

const SLIDES = [
  (pager) => ({
    style: bg(accent + 'Soft'),
    html: `${brandRow(pager)}
    <div class="middle" style="gap:22px">
      <div class="overline">Groot nieuws aan onze tafel</div>
      <div class="q" style="font-size:54px; line-height:60px; letter-spacing:-0.8px">We hebben een app gemaakt!</div>
      ${doodle('Squiggle', 0.95)}
    </div>
    <div class="foot" style="align-items:flex-end">
      <div>${doodle('StarScatter', 1.8)}</div>
      <span class="label" style="display:flex; align-items:center; gap:6px">Swipe ${icon('arrowRight', 22, 'line')}</span>
    </div>`,
  }),
  story('star', 'Zo begon het', 'Elke avond onze hoogtepunten', [
    'Ook na een rotdag is er altijd iets leuks. En met kerst schrijven we de antwoorden op onze adventskaartjes op.',
  ], 'ochre'),
  story('compare', 'Het idee', 'Dezelfde vraag, een jaar later', [
    'Eén vraag aan tafel. De app bewaart de antwoorden, en later komt de vraag terug. Kijken hoe jullie toen antwoordden!',
  ], 'sky'),
  (pager) => ({
    style: bg(accent + 'Soft'),
    html: `${brandRow(pager)}
    <div class="middle center" style="gap:20px">
      ${logo('mark-on-light', { width: 96 })}
      <div class="q" style="font-size:44px; line-height:50px">Wie test mee?</div>
      <div class="body" style="max-width:400px">Heb je Android? Test de app twee weken met je gezin, je partner of gewoon in je eentje.</div>
      <div class="label" style="font-size:20px; color:var(--sd-color-ink)">Stuur ons een berichtje!</div>
      ${doodle('HeartTrail', 0.7)}
    </div>
    <div class="foot" style="justify-content:center"><span class="italic" style="font-size:17px; color:var(--sd-color-inkSoft)">${esc(tokens.slogan)}</span></div>`,
  }),
];

const CAPTION = `We hebben een app gemaakt!

Al jaren delen we aan tafel elke avond ons hoogtepunt van de dag, en met kerst schrijven we de antwoorden op onze adventskaartjes op. Daaruit kwam SameDay: één vraag aan tafel, en later lees je terug wat iedereen toen zei.

Nu zoeken we testers met een Android-telefoon. Met je gezin, samen of alleen: twee weken proberen en ons eerlijk vertellen wat je ervan vindt.

Zin om mee te doen? Stuur ons een berichtje!`;

const ALT = 'Vier dia\'s in de huisstijl van SameDay: we hebben een app gemaakt, hoe het idee ontstond uit hoogtepunten aan tafel en adventskaartjes, het idee van dezelfde vraag een jaar later, en een oproep aan Android-gebruikers om twee weken mee te testen.';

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
