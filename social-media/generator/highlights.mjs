// Omslagen voor de uitgelichte verhalen (Story Highlights) van @sameday_app.
// 1080×1920 (Story-formaat). Instagram toont alleen het midden in een cirkel, dus het pictogram staat
// gecentreerd op een vlakke zachte kleur, zonder tekst (de titel zet je in Instagram zelf).
// Alleen Brand Kit: tokens, pictogrammen uit brand/icons/duo. Doet geen netwerkaanroep.
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { brandCss, icon, SM_DIR } from './brand.mjs';
import { PROFILE } from './profile.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const SOFT = ['terracottaSoft', 'ochreSoft', 'sageSoft', 'skySoft', 'plumSoft', 'roseSoft'];
export const HIGHLIGHT_DIR = join(SM_DIR, 'output/profile/highlights');
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function coverHtml(h, i) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>${brandCss()}
html,body{margin:0;width:1080px;height:1920px;background:var(--sd-color-${SOFT[i % SOFT.length]})}
.c{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
</style></head><body><div class="c">${icon(h.icon, 460)}</div></body></html>`;
}

if (process.argv[1] && process.argv[1].endsWith('highlights.mjs')) {
  mkdirSync(HIGHLIGHT_DIR, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, h] of PROFILE.highlights.entries()) {
    await page.setContent(coverHtml(h, i), { waitUntil: 'load' });
    const file = join(HIGHLIGHT_DIR, `${String(i + 1).padStart(2, '0')}-${slug(h.label)}.png`);
    await page.screenshot({ path: file });
    console.log(file.replace(SM_DIR + '/', ''));
  }
  await browser.close();
}
