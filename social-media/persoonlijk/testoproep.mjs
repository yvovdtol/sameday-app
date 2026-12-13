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
      <div class="overline">Ons eigen project</div>
      <div class="q" style="font-size:50px; line-height:56px; letter-spacing:-0.8px">We hebben een app gemaakt. En we zoeken testers.</div>
      ${doodle('Squiggle', 0.95)}
    </div>
    <div class="foot" style="align-items:flex-end">
      <div>${doodle('EveningCloud', 2)}</div>
      <span class="label" style="display:flex; align-items:center; gap:6px">Swipe ${icon('arrowRight', 22, 'line')}</span>
    </div>`,
  }),
  story('star', 'Het begon aan onze eigen tafel', 'Elke avond onze hoogtepunten', [
    'Al jaren vertellen we tijdens het eten wat het leukste moment van de dag was.',
    'Ook na een rotdag is er altijd wel iets. En daar komen vaak de leukste gesprekken uit.',
  ], 'ochre'),
  story('christmasTree', 'En met kerst', 'Adventskaartjes met vragen', [
    'Elk jaar maken we kaartjes met vragen en schrijven we de antwoorden op.',
    'Het mooiste is teruglezen wat iedereen een jaar eerder zei.',
  ], 'sage'),
  story('compare', 'Zo ontstond SameDay', 'Dezelfde vraag, een beetje ouder', [
    'Eén vraag aan tafel. Iedereen antwoordt, en de app bewaart de antwoorden.',
    'Na een halfjaar of een jaar komt dezelfde vraag terug. Dan zie je hoe jullie hem toen beantwoordden.',
  ], 'sky'),
  (pager) => ({
    html: `${brandRow(pager)}
    <div class="middle" style="gap:20px">
      <div class="overline">Wat zit erin</div>
      ${[
        ['today', 'Elke vraagdag één vraag, ook in een makkelijkere versie voor jonge kinderen'],
        ['star', 'Ruimte voor ieders hoogtepunt van vandaag'],
        ['journal', 'Herinneringen om terug te lezen, met "Toen en nu"'],
        ['heart', 'Geen streaks, geen punten, geen druk'],
      ].map(([ic, t]) => `<div style="display:flex; gap:18px; align-items:center"><div style="flex:none; display:flex">${iconBlob(ic, 'rose', 64)}</div><div class="body" style="margin:0">${esc(t)}</div></div>`).join('')}
    </div>
    <div class="foot"><span></span>${doodle('SparkleCluster', 0.7)}</div>`,
  }),
  (pager) => ({
    style: bg(accent + 'Soft'),
    html: `${brandRow(pager)}
    <div class="middle center" style="gap:20px">
      ${logo('mark-on-light', { width: 96 })}
      <div class="q" style="font-size:42px; line-height:48px">Doe je mee?</div>
      <div class="body" style="max-width:420px">We zoeken gezinnen, stellen en ook mensen alleen, met een Android-telefoon, die de app twee weken willen testen en ons eerlijk vertellen wat ze ervan vinden.</div>
      <div class="label" style="font-size:20px; color:var(--sd-color-ink)">Stuur ons een berichtje</div>
      ${doodle('HeartTrail', 0.7)}
    </div>
    <div class="foot" style="justify-content:center"><span class="italic" style="font-size:17px; color:var(--sd-color-inkSoft)">${esc(tokens.slogan)}</span></div>`,
  }),
];

const CAPTION = `We hebben iets gemaakt, en we hebben jullie hulp nodig.

Al jaren vertellen we elke avond tijdens het eten onze hoogtepunten van de dag. Ook als je een rotdag hebt gehad, is er altijd wel iets wat leuk was. En daar komen vaak de leukste gesprekken uit.

Met kerst maken we adventskaartjes met vragen, en de antwoorden schrijven we elk jaar op. Teruglezen wat iedereen een jaar eerder zei, is misschien wel het mooiste deel.

Zo kwamen we op het idee voor SameDay: een app met één vraag aan tafel. De antwoorden worden bewaard, en na een halfjaar of een jaar komt dezelfde vraag terug. Dan zie je hoe jullie hem toen beantwoordden.

Nu zoeken we testers. Gezinnen, maar ook stellen of mensen alleen, want je kunt de vragen ook samen of in je eentje doen. Je hebt een Android-telefoon nodig, en je gebruikt de app twee weken en vertelt ons eerlijk wat je ervan vindt: wat werkt, wat onhandig is, wat je mist.

Doe je mee? Stuur ons een berichtje.`;

const ALT = 'Zes dia\'s in de huisstijl van SameDay: hoe de makers al jaren aan tafel hun hoogtepunten delen en met kerst vragen op adventskaartjes beantwoorden, hoe daaruit de app SameDay ontstond, wat erin zit, en een oproep aan Android-gebruikers om de app twee weken te testen.';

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
