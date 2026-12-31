#!/usr/bin/env node
// Lanceringsstories (9:16): vijf beelden die samen de Highlight 'Download' vullen. Nooit automatisch geplaatst;
// gebruik ze pas na uitdrukkelijk akkoord van de eigenaar en controleer eerst prijs, proef en landen.
// Gebruik: node social-media/generator/launch.mjs   → output/launch/01-….png
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { doodle, icon, logo, missingFonts, SM_DIR } from './brand.mjs';
import { esc, FORMATS, page, shadow } from './templates.mjs';

const OUT = join(SM_DIR, 'output/launch');
const fill = (n) => `background:var(--sd-color-${n});`;
const title = (t, s = 40, x = '') => `<div class="fr6" style="font-size:${s}px; line-height:${Math.round(s * 1.14)}px; letter-spacing:-.8px; ${x}">${esc(t)}</div>`;
const body = (t, x = '') => `<div class="in" style="font-size:16.5px; line-height:25px; color:var(--sd-color-ink); ${x}">${esc(t)}</div>`;
const foot = (v = 'on-light') => `<div class="abs" style="left:30px; bottom:84px; line-height:0">${logo(`horizontal-${v}`, { height: 32 })}</div>`;
const phone = (src, top) => `<div class="abs" style="left:50%; margin-left:-98px; top:${top}px; width:196px; height:372px; border-radius:30px; overflow:hidden; border:5px solid var(--sd-color-ink); box-shadow:${shadow('lifted')}"><img style="width:100%; display:block" src="data:image/png;base64,${readFileSync(join(SM_DIR, 'content/screens', `${src}.png`)).toString('base64')}"></div>
  <div class="abs in" style="left:0; right:0; top:${top + 384}px; text-align:center; font-size:12px">Example family, made up for this demo</div>`;

const STORIES = {
  '01-here': { style: fill('sage') + 'padding:0', html: `<div class="abs ring" style="width:300px; height:300px; right:-70px; bottom:36px; ${fill('sageSoft')}"></div><div class="abs" style="right:14px; bottom:88px; line-height:0">${icon('sameTable', 168)}</div>
    <div class="abs" style="top:120px; left:30px; right:30px">${title('SameDay is here.', 48)}${body('One question a day for your whole family.', 'margin-top:14px; font-size:19px; line-height:27px')}</div>${foot('mono-dark')}` },
  '02-question': { style: fill('ochreSoft') + 'padding:0', html: `<div class="abs" style="top:88px; left:30px; right:30px; text-align:center">${title('Tonight’s question is waiting', 30)}</div>${phone('today', 176)}` },
  '03-again': { style: fill('roseSoft') + 'padding:0', html: `<div class="abs" style="top:88px; left:30px; right:30px; text-align:center">${title('A year later, ask it again', 30)}</div>${phone('then', 176)}` },
  '04-trial': { style: fill('skySoft') + 'padding:0', html: `<div class="abs" style="left:28px; right:28px; top:150px; padding:58px 26px 32px; border-radius:30px; ${fill('surface')} box-shadow:${shadow('lifted')}">${title('Try it first', 36)}${body('Your first evening is free.', 'margin-top:16px')}${body('New subscribers then get 14 days to try everything.', 'margin-top:10px')}${body('After that it renews every month, unless you cancel at least 24 hours before the trial ends.', 'margin-top:10px')}</div>
    <div class="abs ring" style="left:50px; top:104px; width:92px; height:92px; ${fill('sky')}">${icon('calendarHeart', 60)}</div>${foot()}` },
  '05-get': { style: fill('ochre') + 'padding:0', html: `<div class="abs" style="top:120px; left:30px; right:30px">${title('Get SameDay for iPhone', 44)}${body('Then ask one question at dinner tonight.', 'margin-top:14px; font-size:19px; line-height:27px')}</div>
    <div class="abs" style="left:30px; top:470px; line-height:0">${doodle('Swirl', 1.1)}</div>${foot('mono-dark')}` },
  // Founding Families: pas als SameDay in de EU én op Google Play staat (besluit eigenaar 31 december 2026).
  'founding-1': { style: fill('skySoft') + 'padding:0', html: `<div class="abs" style="top:80px; left:30px; right:30px; text-align:center">${title('Same table. Same question. A little older.', 25)}</div>${phone('then', 176)}` },
  'founding-2': { style: fill('plum') + 'padding:0', html: `<div class="abs ring" style="width:300px; height:300px; right:-70px; bottom:36px; ${fill('plumSoft')}"></div><div class="abs" style="right:14px; bottom:88px; line-height:0">${icon('family', 168)}</div>
    <div class="abs" style="top:120px; left:30px; right:30px">${title('We’re looking for our first 100 Founding Families.', 42, 'color:var(--sd-color-surface)')}</div>${foot('mono-light')}` },
  'founding-3': { style: fill('ochreSoft') + 'padding:0', html: `<div class="abs" style="left:28px; right:28px; top:150px; padding:58px 26px 32px; border-radius:30px; ${fill('surface')} box-shadow:${shadow('lifted')}">${title('Two months free', 32)}${body('iPhone: code FAMILY2027, link in bio.', 'margin-top:16px')}${body('Android: message us the word “family” and we send you your own code.', 'margin-top:10px')}</div>
    <div class="abs ring" style="left:50px; top:104px; width:92px; height:92px; ${fill('ochre')}">${icon('gift', 60)}</div>${foot()}` },
  'founding-4': { style: fill('sageSoft') + 'padding:0', html: `<div class="abs" style="left:28px; right:28px; top:116px; padding:58px 26px 32px; border-radius:30px; ${fill('surface')} box-shadow:${shadow('lifted')}">${title('Good to know', 36)}${body('After two months it renews every month at the normal price in your country.', 'margin-top:16px')}${body('Not for you? Cancel at least 24 hours before the free period ends.', 'margin-top:10px')}${body('100 places in total: 70 on iPhone, 30 on Android.', 'margin-top:10px')}</div>
    <div class="abs ring" style="left:50px; top:70px; width:92px; height:92px; ${fill('sage')}">${icon('calendarHeart', 60)}</div>${foot()}` },
};

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const f = FORMATS.story;
const p = await browser.newPage({ viewport: { width: f.width, height: f.height }, deviceScaleFactor: f.scale });
mkdirSync(OUT, { recursive: true });
for (const [name, s] of Object.entries(STORIES)) {
  await p.setContent(page({ format: 'story', ...s }), { waitUntil: 'load' });
  const missing = await p.evaluate(missingFonts);
  if (missing.length) throw new Error(`Lettertype niet geladen: ${missing.join(', ')}`);
  await p.locator('.card').screenshot({ path: join(OUT, `${name}.png`) });
}
await browser.close();
console.log(`lancering: ${Object.keys(STORIES).length} Stories in ${OUT}`);
