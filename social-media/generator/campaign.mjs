#!/usr/bin/env node
// Campagne-Stories (9:16): één per dag uit content/campaign.json, in zeven wisselende composities.
// Gebruik: node social-media/generator/campaign.mjs [--only 1,2,3]   → output/campaign/<datum>.png
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { doodle, icon, logo, missingFonts, SM_DIR } from './brand.mjs';
import { esc, FORMATS, page, shadow } from './templates.mjs';

export const CAMPAIGN_FILE = join(SM_DIR, 'content/campaign.json');
export const CAMPAIGN_OUT = join(SM_DIR, 'output/campaign');
export const loadCampaign = () => (existsSync(CAMPAIGN_FILE) ? JSON.parse(readFileSync(CAMPAIGN_FILE, 'utf8')) : null);
export const campaignDate = (c, d) => `${c.month}-${String(d).padStart(2, '0')}`;

const ACCENTS = ['ochre', 'sage', 'terracotta', 'sky', 'rose', 'plum'];
const fill = (n) => `background:var(--sd-color-${n});`;
const ink = (a) => `color:var(--sd-color-${a === 'plum' || a === 'ink' ? 'onAccent' : 'ink'});`;
const q = (text, sizes, extra = '') => {
  const s = text.length <= 38 ? sizes[0] : text.length <= 56 ? sizes[1] : sizes[2];
  return `<div class="fr6" style="font-size:${s}px; line-height:${Math.round(s * 1.14)}px; letter-spacing:-.8px; ${extra}">${esc(text)}</div>`;
};
/** Bovenregel met campagnenaam en dag; onderregel met tagline en logo. `on` = kleur waar de tekst op staat. */
const frame = (c, day, on, { foot = true } = {}) => {
  const solid = ACCENTS.includes(on);
  const tone = on === 'ink' ? 'on-dark' : solid ? (on === 'plum' ? 'mono-light' : 'mono-dark') : 'on-light';
  return `<div class="abs" style="top:78px; left:30px; right:30px; display:flex; justify-content:space-between; align-items:center">
      <div class="ov" style="font-size:11px; ${solid || on === 'ink' ? ink(on) : ''}">${esc(c.name)}</div>
      <span class="pill" style="${fill(on === 'ink' || solid ? 'surface' : 'ink')} color:var(--sd-color-${on === 'ink' || solid ? 'ink' : 'onAccent'}); padding:4px 12px; font-size:12px">Day ${day.d}</span></div>
    ${foot ? `<div class="abs" style="left:30px; bottom:84px; line-height:0">${logo(`horizontal-${tone}`, { height: 32 })}</div>` : ''}`;
};

const LAYOUTS = [
  // 1. Volle kleur, groot pictogram in een cirkel
  (c, d, a) => ({ style: fill(a) + 'padding:0', html: `${frame(c, d, a)}
    <div class="abs ring" style="width:300px; height:300px; right:-70px; bottom:36px; ${fill(a + 'Soft')}"></div>
    <div class="abs" style="right:14px; bottom:88px; line-height:0; transform:rotate(-7deg)">${icon(d.icon, 168)}</div>
    <div class="abs" style="top:134px; left:30px; right:30px">${q(d.q, [42, 37, 32], ink(a))}</div>` }),
  // 2. Kaart, licht gedraaid
  (c, d, a) => ({ style: fill(a + 'Soft') + 'padding:0', html: `${frame(c, d, a + 'Soft')}
    <div class="abs" style="left:28px; right:28px; top:190px; padding:58px 24px 34px; border-radius:30px; text-align:center; ${fill('surface')} box-shadow:${shadow('lifted')}; transform:rotate(-1.6deg)">${q(d.q, [34, 31, 27])}</div>
    <div class="abs ring" style="left:50%; margin-left:-46px; top:140px; width:92px; height:92px; ${fill(a)}">${icon(d.icon, 60)}</div>
    <div class="abs" style="right:20px; bottom:110px; line-height:0">${doodle('SparkleCluster', 1.2)}</div>` }),
  // 3. Veld van pictogrammen onder de vraag
  (c, d, a) => ({ style: fill(a) + 'padding:0', html: `<div class="abs" style="left:0; right:0; top:0; height:356px; ${fill('background')}"></div>${frame(c, d, 'background', { foot: false })}
    <div class="abs" style="top:130px; left:30px; right:30px">${q(d.q, [38, 34, 30])}</div>
    ${Array.from({ length: 12 }, (_, i) => { const [r, k] = [Math.floor(i / 4), i % 4]; return `<span class="abs ring" style="left:${-28 + k * 106 + (r % 2 ? -46 : 0)}px; top:${378 + r * 92}px; width:82px; height:82px; ${fill(i % 2 ? 'surface' : a + 'Soft')} transform:rotate(${[-8, 6, -3, 9][(i + r) % 4]}deg)">${icon([d.icon, 'chat', d.icon, 'heart'][(i + r) % 4], 50)}</span>`; }).join('')}` }),
  // 4. Dagcijfer als beeld
  (c, d, a) => ({ style: fill('background') + 'padding:0', html: `${frame(c, d, 'background')}
    <div class="abs fr6" style="left:22px; top:104px; font-size:210px; line-height:220px; letter-spacing:-12px; color:var(--sd-color-${a})">${d.d}</div>
    <div class="abs ring" style="right:30px; top:226px; width:84px; height:84px; ${fill(a + 'Soft')}">${icon(d.icon, 54)}</div>
    <div class="abs" style="top:338px; left:30px; right:30px">${q(d.q, [36, 32, 28])}</div>` }),
  // 5. Boog
  (c, d, a) => ({ style: fill(a + 'Soft') + 'padding:0', html: `${frame(c, d, a + 'Soft')}
    <div class="abs" style="left:34px; right:34px; top:122px; height:398px; border-radius:146px 146px 26px 26px; padding:48px 24px 0; text-align:center; ${fill(a)}">
      <span class="ring" style="width:96px; height:96px; margin:0 auto 22px; ${fill('surface')}">${icon(d.icon, 62)}</span>${q(d.q, [34, 30, 26], ink(a))}</div>` }),
  // 6. Avond: donker met een licht rondje
  (c, d, a) => ({ style: fill('ink') + 'padding:0', html: `${frame(c, d, 'ink')}
    <div class="abs ring" style="right:30px; top:136px; width:112px; height:112px; ${fill(a)}">${icon(d.icon, 72)}</div>
    <div class="abs" style="top:284px; left:30px; right:30px">${q(d.q, [40, 35, 31], 'color:var(--sd-color-onAccent);')}</div>` }),
  // 7. Tekstballon
  (c, d, a) => ({ style: fill('surface') + 'padding:0', html: `${frame(c, d, 'surface')}
    <div class="abs" style="left:28px; right:28px; top:138px; padding:32px 26px 36px; border-radius:32px 32px 32px 8px; ${fill(a)}">${q(d.q, [36, 32, 28], ink(a))}</div>
    <div class="abs ring" style="left:28px; bottom:136px; width:112px; height:112px; ${fill(a + 'Soft')}">${icon(d.icon, 72)}</div>
    <div class="abs" style="right:34px; bottom:150px; line-height:0">${doodle('Swirl', 1.1)}</div>` }),
];

export function campaignStory(c, day) {
  const i = day.d - 1;
  // Per ronde van zeven schuift de kleur op, zodat dezelfde compositie nooit dezelfde kleur heeft.
  return LAYOUTS[i % LAYOUTS.length](c, day, ACCENTS[(i * 5 + 2 * Math.floor(i / 7)) % ACCENTS.length]);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const c = loadCampaign();
  const only = process.argv.includes('--only') ? new Set(process.argv[process.argv.indexOf('--only') + 1].split(',').map(Number)) : null;
  const { chromium } = createRequire(import.meta.url)('playwright');
  const browser = await chromium.launch();
  const f = FORMATS.story;
  const p = await browser.newPage({ viewport: { width: f.width, height: f.height }, deviceScaleFactor: f.scale });
  mkdirSync(CAMPAIGN_OUT, { recursive: true });
  for (const day of c.days.filter((x) => !only || only.has(x.d))) {
    await p.setContent(page({ format: 'story', ...campaignStory(c, day) }), { waitUntil: 'load' });
    const missing = await p.evaluate(missingFonts);
    if (missing.length) throw new Error(`Lettertype niet geladen: ${missing.join(', ')}`);
    await p.locator('.card').screenshot({ path: join(CAMPAIGN_OUT, `${campaignDate(c, day.d)}.png`) });
  }
  writeFileSync(join(CAMPAIGN_OUT, 'VRAGEN.md'), `# ${c.name}\n\n${c.tagline}\n\n${c.days.map((x) => `${x.d}. ${x.q}`).join('\n')}\n`);
  await browser.close();
  console.log(`campagne: ${only ? only.size : c.days.length} Stories in ${CAMPAIGN_OUT}`);
}
