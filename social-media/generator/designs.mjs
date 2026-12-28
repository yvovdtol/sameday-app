// Visuele templates voor Instagram: speelser en afwisselender dan de app, maar met dezelfde Brand Kit.
// Elke template is een eigen compositie (tekstpositie, schaal, vormen, witruimte, decoratie, logopositie).
// Variatie per post via `v`: { bg, accent, logo, deco, align } — gekozen door variety.mjs op basis van de geschiedenis.
// Regels: kleuren alleen via var(--sd-color-*), lettertypen alleen via var(--sd-font-*), beeld alleen uit brand/
// (icon/doodle/logo). Vormen zijn eenvoudige geometrische of organische vlakken in huiskleuren.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATEGORY_STYLE, category, doodle, icon, logo, question, SM_DIR, tokens } from './brand.mjs';
import { bg, esc, qSize, shadow, statementCore } from './templates.mjs';

const R = tokens.radii;
// Inktkleur van lijnpictogrammen (uit de tokens) om ze op donkere vlakken om te kleuren.
const INK_RE = new RegExp(tokens.colors.ink, 'gi');

export function designCss() {
  return `
.dz { position:absolute; inset:0; overflow:hidden; }
.abs { position:absolute; }
.lg { position:absolute; z-index:5; line-height:0; }
.pg { position:absolute; z-index:5; font-size:12px; font-weight:600; letter-spacing:.5px; color:var(--sd-color-inkMuted); }
.fr { font-family:var(--sd-font-display); font-weight:500; color:var(--sd-color-ink); }
.fr6 { font-family:var(--sd-font-display); font-weight:600; color:var(--sd-color-ink); }
.it { font-family:var(--sd-font-display); font-style:italic; font-weight:400; }
.ov { font-weight:600; font-size:12.5px; line-height:18px; letter-spacing:1.4px; text-transform:uppercase; color:var(--sd-color-terracotta); }
.in { font-family:var(--sd-font-body); color:var(--sd-color-inkSoft); }
.sf { background:var(--sd-color-surface); box-shadow:${shadow('soft')}; }
.lift { box-shadow:${shadow('lifted')}; }
.dark, .dark .fr, .dark .fr6 { color:var(--sd-color-onAccent); }
.dark .in { color:var(--sd-color-line); }
.dark .ov { color:var(--sd-color-ochre); }
.fr, .fr6, .it, .q { text-wrap:balance; }
.it.in { font-family:var(--sd-font-display); } /* cursief is altijd het merklettertype */
.pill { display:inline-flex; align-items:center; gap:8px; border-radius:${R.pill}px; padding:8px 16px; font-weight:600; font-size:14px; }
.ring { border-radius:50%; display:flex; align-items:center; justify-content:center; }
`;
}

// ---- Hulpjes ------------------------------------------------------------------

const DARK_BGS = new Set(['ink']);
const isDark = (v) => DARK_BGS.has(v.bg);
const fill = (name) => `background:var(--sd-color-${name});`;

/** Logo op een van vijf posities; altijd een officieel bestand, met vrije ruimte rondom. */
function placeLogo(pos = 'tl', dark = false, solid = null) {
  // Op een volle huiskleur valt het groene logo weg: daar de officiële eenkleurige versie.
  const tone = solid ? (solid === 'plum' ? 'mono-light' : 'mono-dark') : dark ? 'on-dark' : 'on-light';
  switch (pos) {
    case 'tr': return `<div class="lg" style="top:36px; right:40px">${logo(`mark-${tone}`, { width: 46 })}</div>`;
    case 'bl': return `<div class="lg" style="bottom:36px; left:44px">${logo(`horizontal-${tone}`, { height: 32 })}</div>`;
    case 'br': return `<div class="lg" style="bottom:36px; right:44px">${logo(`horizontal-${tone}`, { height: 32 })}</div>`;
    case 'bc': return `<div class="lg" style="bottom:34px; left:50%; transform:translateX(-50%)">${logo(`mark-${tone}`, { width: 44 })}</div>`;
    default: return `<div class="lg" style="top:38px; left:44px">${logo(`horizontal-${tone}`, { height: 34 })}</div>`;
  }
}
function pager(ctx, pos = 'tr') {
  if (!ctx.pager) return '';
  const p = { tr: 'top:46px; right:44px', tl: 'top:46px; left:44px', trl: 'top:46px; right:104px', br: 'bottom:44px; right:44px' }[pos] ?? pos;
  return `<div class="pg" style="${p}">${ctx.pager}</div>`;
}
/**
 * Eerste dia: rechtsboven (carrousel-, Reel- en speldpictogram) en linksonder (weergaventeller) legt Instagram
 * in het profielraster iets over de post. Het logo gaat daar dus nooit staan, maar linksboven.
 */
const safePos = (pos, ctx) => (ctx.first && ['tr', 'bl'].includes(pos) ? 'tl' : pos);
/** Kleine regel onderaan: op de eerste dia rechts, weg van de weergaventeller. */
const footSide = (ctx) => (ctx.first ? 'right:44px; text-align:right' : 'left:44px');
/** Logo en paginanummer zonder botsing. */
function chrome(v, ctx, def = 'tl') {
  const pos = safePos(v.logo ?? def, ctx);
  // Paginanummer rechtsboven; staat het logo daar, dan links van het logo (nooit over de bovenregel heen).
  return placeLogo(pos, isDark(v), v.solid) + pager(ctx, pos === 'tr' ? 'trl' : 'tr');
}
/** Leesbare tekstkleur op een volle huiskleur: licht op pruim, inkt op de rest. */
const solidInk = (a) => (a === 'plum' ? 'var(--sd-color-onAccent)' : 'var(--sd-color-ink)');
const size = (text, sizes) => qSize(text, sizes);
const qHtml = (text, sizes, extra = '') => {
  const s = size(text, sizes);
  return `<div class="fr" style="font-size:${s}px; line-height:${Math.round(s * 1.12)}px; letter-spacing:${s > 50 ? -1.2 : -0.6}px; ${extra}">${esc(text)}</div>`;
};
const decoAt = (name, style, scale = 1) => (name ? `<div class="abs" style="${style}; line-height:0">${doodle(name, scale)}</div>` : '');
const iconIn = (name, accent, d, inner = 0.6, extra = '') => `<span class="ring" style="width:${d}px; height:${d}px; ${fill(accent + 'Soft')} ${extra}">${icon(name, Math.round(d * inner))}</span>`;
const catOf = (s) => (s.questionId ? question(s.questionId).category : null);
const people = (accents, d = 22) => `<span style="display:inline-flex; gap:6px">${accents.map((a) => `<span class="ring" style="width:${d}px; height:${d}px; ${fill(a)}"></span>`).join('')}</span>`;

// ---- Templates ----------------------------------------------------------------
// Elke template: { kinds: [slide-types], render(s, ctx, v) → { style, html } }.

export const DESIGNS = {
  // 1. Grote typografie, bijna paginavullend
  giant: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      return {
        style: fill(v.bg ?? st.accent + 'Soft'),
        html: `${chrome(v, ctx, 'bl')}
        <div class="abs" style="top:96px; left:44px; right:44px">
          <div class="ov" style="margin-bottom:16px">${esc(s.label ?? 'Tonight at the table')}</div>
          ${qHtml(q.text.en, [66, 56, 46, 38], 'font-weight:500')}
        </div>
        <div class="abs" style="right:34px; bottom:30px; line-height:0">${icon(st.icon, 132)}</div>`,
      };
    },
  },

  // 2. Gesprekswolk met "mensen" eromheen
  bubble: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      const a = v.accent ?? st.accent;
      return {
        style: fill(v.bg ?? 'background'),
        html: `${chrome(v, ctx, 'tr')}
        <div class="abs sf" style="top:110px; left:40px; right:40px; bottom:170px; border-radius:44px; padding:44px 40px; display:flex; flex-direction:column; justify-content:center; gap:16px">
          <div class="ov">${esc(s.label ?? 'A question for the table')}</div>
          ${qHtml(q.text.en, [50, 44, 37, 31])}
        </div>
        <div class="abs sf" style="left:96px; bottom:146px; width:46px; height:46px; transform:rotate(45deg); border-radius:6px; box-shadow:none"></div>
        ${decoAt(v.deco ?? 'SparkleCluster', 'top:508px; right:120px', 0.9)}
        <div class="abs" style="right:44px; bottom:52px; display:flex; align-items:center; gap:14px">
          <span class="in" style="font-size:14px; font-weight:500">Everyone gets a turn</span>${people(['terracotta', 'ochre', 'sage', 'sky'], 24)}${iconIn(st.icon, a, 56)}
        </div>`,
      };
    },
  },

  // 3. Schuin notitiekaartje met plakband
  sticky: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      const a = v.accent ?? st.accent;
      return {
        style: fill(v.bg ?? a + 'Soft'),
        html: `${chrome(v, ctx, 'bc')}
        <div class="abs sf lift" style="top:110px; left:62px; right:62px; height:390px; border-radius:${R.md}px; transform:rotate(-2.5deg); padding:56px 40px 40px; display:flex; flex-direction:column; gap:18px">
          <div class="ov">${esc(s.label ?? 'Save for dinner')}</div>
          ${qHtml(q.text.en, [40, 35, 30, 26])}
          <div style="margin-top:auto">${doodle('Squiggle', 0.8)}</div>
        </div>
        <div class="abs" style="top:96px; left:200px; width:120px; height:30px; ${fill('surfaceMuted')} opacity:.85; transform:rotate(-6deg); border-radius:4px"></div>
        ${decoAt(v.deco ?? 'HeartTrail', 'top:540px; right:52px', 0.8)}`,
      };
    },
  },

  // 4. Boog (organische vorm) met gecentreerde vraag
  arch: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      const a = v.accent ?? st.accent;
      return {
        style: fill(v.bg ?? 'background'),
        html: `${chrome(v, ctx, 'tl')}
        <div class="abs" style="left:60px; right:60px; top:122px; bottom:0; border-radius:220px 220px 0 0; ${fill(a + 'Soft')}"></div>
        ${decoAt(v.deco ?? 'StarScatter', 'top:96px; right:56px', 1.1)}
        <div class="abs" style="left:94px; right:94px; top:210px; display:flex; flex-direction:column; align-items:center; text-align:center; gap:20px">
          ${iconIn(st.icon, 'surface', 72).replace('surfaceSoft', 'surface')}
          ${qHtml(q.text.en, [40, 34, 29, 25])}
          ${doodle('Squiggle', 0.8)}
        </div>`,
      };
    },
  },

  // 5. Grote cirkel
  circle: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      const a = v.accent ?? st.accent;
      return {
        style: fill(v.bg ?? 'surface'),
        html: `${chrome(v, ctx, 'bc')}
        <div class="abs ring" style="width:470px; height:470px; left:35px; top:86px; ${fill(a + 'Soft')}"></div>
        <div class="abs" style="left:96px; right:96px; top:150px; height:340px; display:flex; flex-direction:column; justify-content:center; align-items:center; text-align:center; gap:16px">
          <div class="ov">${esc(s.label ?? 'Question of the day')}</div>
          ${qHtml(q.text.en, [40, 34, 29, 25])}
        </div>
        <div class="abs" style="left:398px; top:96px">${iconIn(st.icon, 'surface', 84).replace('surfaceSoft', 'surface')}</div>
        ${decoAt(v.deco ?? 'Swirl', 'left:40px; top:470px', 1.4)}`,
      };
    },
  },

  // 6. Twee kleurvlakken, pictogram op de rand
  split: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      const a = v.accent ?? st.accent;
      return {
        style: fill('background'),
        html: `<div class="abs" style="left:0; right:0; top:0; height:300px; ${fill(v.bg ?? a + 'Soft')}"></div>
        ${chrome({ ...v, bg: null }, ctx, 'tr')}
        <div class="abs ov" style="top:112px; left:44px">${esc(category(q.category).name.en)}</div>
        <div class="abs fr6" style="top:140px; left:42px; font-size:60px; line-height:64px; letter-spacing:-1.5px; opacity:.95">Tonight's<br>question</div>
        <div class="abs" style="top:236px; right:52px">${iconIn(st.icon, 'surface', 124).replace('surfaceSoft', 'surface')}</div>
        <div class="abs" style="top:388px; left:44px; right:60px">${qHtml(q.text.en, [38, 33, 29, 25])}</div>
        ${decoAt('Squiggle', 'right:44px; bottom:52px', 0.9)}`,
      };
    },
  },

  // 7. Donkere variant (inkt), voor contrast in het raster
  dark: {
    kinds: ['question', 'quote'],
    render(s, ctx, v) {
      const text = s.questionId ? question(s.questionId).text.en : s.text;
      const st = s.questionId ? CATEGORY_STYLE[catOf(s)] : { icon: 'quote', accent: 'terracotta' };
      return {
        style: fill('ink'),
        html: `<div class="dz dark">
          ${placeLogo('tl', true)}${pager(ctx, 'tr')}
          <div class="abs ring" style="width:180px; height:180px; right:-50px; top:-50px; ${fill('terracotta')}"></div>
          <div class="abs ring" style="width:16px; height:16px; right:150px; top:150px; ${fill('ochre')}"></div>
          <div class="abs" style="left:44px; right:60px; top:170px; display:flex; flex-direction:column; gap:22px">
            <div class="ov">${esc(s.label ?? (s.questionId ? 'After the plates are cleared' : 'Something to keep'))}</div>
            ${s.questionId ? qHtml(text, [46, 40, 34, 29]) : `<div class="it" style="font-size:38px; line-height:46px">${esc(text)}</div>`}
            ${doodle('Squiggle', 0.9)}
          </div>
          <div class="abs" style="right:44px; bottom:48px">${iconIn(st.icon, 'surface', 64).replace('surfaceSoft', 'surface')}</div>
        </div>`,
      };
    },
  },

  // 8. Stapel kaarten
  stack: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      const a = v.accent ?? st.accent;
      const other = a === 'sky' ? 'rose' : 'sky';
      return {
        style: fill(v.bg ?? 'background'),
        html: `${chrome(v, ctx, 'tl')}
        <div class="abs" style="top:150px; left:70px; right:50px; height:380px; border-radius:${R.xl}px; ${fill(other + 'Soft')} transform:rotate(5deg)"></div>
        <div class="abs" style="top:146px; left:56px; right:62px; height:380px; border-radius:${R.xl}px; ${fill(a + 'Soft')} transform:rotate(-3deg)"></div>
        <div class="abs sf" style="top:140px; left:52px; right:52px; height:380px; border-radius:${R.xl}px; padding:40px 36px; display:flex; flex-direction:column; gap:16px">
          <div style="display:flex; justify-content:space-between; align-items:center"><span class="ov">${esc(s.label ?? 'Card of the day')}</span>${icon(st.icon, 40)}</div>
          <div style="flex:1; display:flex; align-items:center">${qHtml(q.text.en, [40, 35, 30, 26])}</div>
        </div>
        <div class="abs in" style="left:0; right:0; bottom:52px; text-align:center; font-size:14px; font-weight:500">Draw a card. Ask the table.</div>`,
      };
    },
  },

  // 9. Dilemma: twee helften
  versus: {
    kinds: ['dilemma'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const [o1, o2] = s.options;
      const half = (o, side) => `<div class="abs" style="top:236px; bottom:0; ${side}:0; width:50%; ${fill(o.accent + 'Soft')} display:flex; flex-direction:column; align-items:center; justify-content:center; gap:20px; padding:0 24px 40px">
          ${iconIn(o.icon, 'surface', 130).replace('surfaceSoft', 'surface')}
          <div class="fr" style="font-size:30px; line-height:34px; text-align:center">${esc(o.label)}</div></div>`;
      return {
        style: fill('background'),
        html: `${chrome(v, ctx, 'tl')}
        <div class="abs" style="top:100px; left:44px; right:44px">
          <div class="ov" style="margin-bottom:10px">Would you rather</div>${qHtml(q.text.en, [30, 28, 25, 22])}
        </div>
        ${half(o1, 'left')}${half(o2, 'right')}
        <div class="abs ring fr" style="width:68px; height:68px; left:236px; top:420px; ${fill('ink')} color:var(--sd-color-onAccent); font-style:italic; font-size:24px">or</div>`,
      };
    },
  },

  // 10. Stelling met schuifmeter
  meter: {
    kinds: ['statement'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      return {
        style: fill(v.bg ?? 'surface'),
        html: `${chrome(v, ctx, 'tr')}
        <div class="abs" style="top:96px; left:44px; display:flex; gap:10px">${(s.icons ?? []).map((n) => iconIn(n, v.accent ?? 'ochre', 64)).join('')}</div>
        <div class="abs" style="top:190px; left:44px; right:44px">
          <div class="ov" style="margin-bottom:12px">Statement</div>${qHtml(statementCore(q.text.en), [46, 40, 35, 30])}
        </div>
        <div class="abs" style="left:44px; right:44px; bottom:120px">
          <div style="position:relative; height:12px; border-radius:${R.pill}px; ${fill('line')}">
            ${[0, 25, 50, 75, 100].map((p) => `<span class="abs ring" style="left:calc(${p}% - 5px); top:1px; width:10px; height:10px; ${fill('lineStrong')}"></span>`).join('')}
            <span class="abs ring lift" style="left:calc(50% - 22px); top:-16px; width:44px; height:44px; ${fill('terracotta')}"></span>
          </div>
          <div style="display:flex; justify-content:space-between; margin-top:20px" class="in"><b style="font-weight:600">Totally agree</b><b style="font-weight:600">No way</b></div>
        </div>
        <div class="abs in" style="${footSide(ctx)}; bottom:48px; font-size:14px">Where do you stand? Everyone explains why.</div>`,
      };
    },
  },

  // 11. Citaat (eigen SameDay-teksten, geen citaten van bekende personen)
  quote: {
    kinds: ['quote'],
    render(s, ctx, v) {
      const a = v.accent ?? 'rose';
      return {
        style: fill(v.bg ?? a + 'Soft'),
        html: `${chrome(v, ctx, 'br')}
        <div class="abs" style="top:70px; left:36px; line-height:0">${icon('quote', 120)}</div>
        <div class="abs" style="top:220px; left:48px; right:48px">
          <div class="it" style="font-size:${s.text.length > 90 ? 34 : 42}px; line-height:${s.text.length > 90 ? 44 : 52}px; letter-spacing:-.4px">${esc(s.text)}</div>
          <div class="in" style="margin-top:22px; font-weight:500">${esc(s.by ?? 'From the SameDay table')}</div>
        </div>
        ${decoAt(v.deco ?? 'HeartTrail', 'left:44px; bottom:112px', 0.9)}`,
      };
    },
  },

  // 12. Herkenbaar gezinsmoment als afvinklijst
  checklist: {
    kinds: ['moment'],
    render(s, ctx, v) {
      const rows = s.lines.map((l, i) => {
        const last = i === s.lines.length - 1 && s.punchline;
        return `<div style="display:flex; gap:14px; align-items:center">
          <span class="ring" style="flex:none; width:34px; height:34px; ${last ? fill('terracotta') : fill('surface') + 'box-shadow:inset 0 0 0 2px var(--sd-color-lineStrong);'}">${last ? '' : icon('check', 22, 'line')}</span>
          <span class="${last ? 'it' : 'in'}" style="font-size:${last ? 24 : 20}px; line-height:1.3; ${last ? 'color:var(--sd-color-terracotta)' : 'color:var(--sd-color-ink)'}">${esc(l)}</span></div>`;
      });
      return {
        style: fill(v.bg ?? 'surface'),
        html: `${chrome(v, ctx, 'tl')}
        <div class="abs" style="top:110px; left:44px; right:44px; display:flex; flex-direction:column; gap:20px">
          <div class="ov">${esc(s.overline ?? 'Family life')}</div>
          <div class="fr" style="font-size:40px; line-height:46px; letter-spacing:-.6px">${esc(s.title)}</div>
          <div style="display:flex; flex-direction:column; gap:16px; margin-top:6px">${rows.join('')}</div>
        </div>
        ${decoAt(v.deco ?? 'Swirl', 'right:40px; bottom:40px', 1.3)}`,
      };
    },
  },

  // 13. Uitdaging met regels
  rules: {
    kinds: ['challenge'],
    render(s, ctx, v) {
      const a = v.accent ?? 'sage';
      return {
        style: fill(v.bg ?? a + 'Soft'),
        html: `${chrome(v, ctx, 'tr')}
        <div class="abs" style="top:96px; left:44px"><span class="pill" style="${fill('ink')} color:var(--sd-color-onAccent)">${icon('star', 20, 'line').replace(INK_RE, 'currentColor')} Dinner table challenge</span></div>
        <div class="abs" style="top:160px; left:44px; right:44px">
          <div class="fr" style="font-size:44px; line-height:50px; letter-spacing:-.8px">${esc(s.title)}</div>
        </div>
        <div class="abs" style="left:44px; right:44px; top:${s.title.length > 40 ? 320 : 280}px; display:flex; flex-direction:column; gap:14px">
          ${s.rules.map((r, i) => `<div class="sf" style="border-radius:${R.lg}px; padding:14px 18px; display:flex; gap:14px; align-items:center">
            <span class="ring fr6" style="flex:none; width:36px; height:36px; ${fill(a + 'Soft')} font-size:18px">${i + 1}</span><span class="in" style="color:var(--sd-color-ink); font-size:17px; line-height:1.35">${esc(r)}</span></div>`).join('')}
        </div>
        <div class="abs in" style="${footSide(ctx)}; bottom:46px; font-size:14px; font-weight:500">${esc(s.footer ?? 'Who at your table would win?')}</div>`,
      };
    },
  },

  // 14. Eén thema, drie leeftijden
  ages: {
    kinds: ['ages'],
    render(s, ctx, v) {
      const tones = ['ochre', 'sage', 'plum'];
      return {
        style: fill(v.bg ?? 'background'),
        html: `${chrome(v, ctx, 'tl')}
        <div class="abs" style="top:100px; left:44px; right:44px">
          <div class="ov" style="margin-bottom:8px">${esc(s.overline ?? 'Conversation starters')}</div>
          <div class="fr" style="font-size:40px; line-height:44px; letter-spacing:-.6px">${esc(s.title ?? 'One table, every age')}</div>
        </div>
        <div class="abs" style="top:226px; left:44px; right:44px; display:flex; flex-direction:column; gap:14px">
          ${s.items.map((it, i) => `<div class="sf" style="border-radius:${R.lg}px; padding:18px 20px; display:flex; gap:16px; align-items:center">
            <span class="ring fr6" style="flex:none; width:60px; height:60px; ${fill(tones[i % 3] + 'Soft')} font-size:20px">${esc(it.age)}</span>
            <span class="fr" style="font-size:21px; line-height:27px">${esc(question(it.questionId).text.en)}</span></div>`).join('')}
        </div>`,
      };
    },
  },

  // 15. Dezelfde vraag, een jaar later
  yearLater: {
    kinds: ['yearLater'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const col = (year, tone, rot) => `<div class="sf" style="flex:1; border-radius:${R.xl}px; padding:22px 18px; transform:rotate(${rot}deg); display:flex; flex-direction:column; gap:14px">
          <span class="pill" style="align-self:flex-start; ${fill(tone + 'Soft')} padding:4px 12px">${year}</span>
          <div class="fr" style="font-size:19px; line-height:24px">${esc(q.text.en)}</div>
          ${[0, 1, 2].map(() => `<div style="height:20px; border-bottom:2px dashed var(--sd-color-lineStrong)"></div>`).join('')}</div>`;
      return {
        style: fill(v.bg ?? 'background'),
        html: `${chrome(v, ctx, 'bc')}
        <div class="abs" style="top:70px; left:44px; right:44px; text-align:center">
          <div class="ov" style="margin-bottom:10px">Same question</div>
          <div class="fr" style="font-size:44px; line-height:48px; letter-spacing:-.8px">One year later</div>
        </div>
        <div class="abs" style="top:210px; left:34px; right:34px; display:flex; gap:16px; align-items:flex-start">${col(s.years?.[0] ?? 'This year', 'terracotta', -2)}${col(s.years?.[1] ?? 'Next year', 'sage', 2)}</div>
        <div class="abs it" style="left:0; right:0; bottom:100px; text-align:center; font-size:22px; color:var(--sd-color-inkSoft)">The question stays. The answers grow up.</div>`,
      };
    },
  },

  // 16. App-teaser met gestileerde telefoon (alleen ✅-functies, geen echte gegevens)
  phone: {
    kinds: ['teaser'],
    render(s, ctx, v) {
      const a = v.accent ?? 'sage';
      return {
        style: fill(v.bg ?? a + 'Soft'),
        html: `${chrome(v, ctx, 'tl')}
        <div class="abs lift" style="left:48px; top:120px; width:220px; height:450px; border-radius:36px; ${fill('ink')} padding:10px; transform:rotate(-4deg)">
          <div style="width:100%; height:100%; border-radius:28px; ${fill('background')} padding:26px 18px; display:flex; flex-direction:column; gap:12px">
            ${logo('mark-on-light', { width: 34 })}
            <div class="ov" style="font-size:9px; letter-spacing:1px; margin-top:16px">${esc(s.screenLabel ?? 'Tonight')}</div>
            <div class="fr" style="font-size:19px; line-height:23px">${esc(s.screenText)}</div>
            ${doodle('Squiggle', 0.5)}
            <div style="margin-top:auto; display:flex; flex-direction:column; gap:8px">${[0, 1, 2].map((i) => `<div style="height:30px; border-radius:12px; ${fill(['terracottaSoft', 'ochreSoft', 'skySoft'][i])}"></div>`).join('')}</div>
          </div>
        </div>
        <div class="abs" style="left:300px; right:40px; top:170px; display:flex; flex-direction:column; gap:16px">
          <div class="ov">${esc(s.overline ?? 'In the SameDay app')}</div>
          <div class="fr" style="font-size:34px; line-height:38px; letter-spacing:-.5px">${esc(s.title)}</div>
          <div class="in" style="font-size:16px; line-height:23px">${esc(s.body)}</div>
        </div>
        ${decoAt('SparkleCluster', 'right:44px; bottom:56px', 1.2)}`,
      };
    },
  },

  // 17. Kies er een (2×2)
  grid: {
    kinds: ['pickOne'],
    render(s, ctx, v) {
      const tones = ['terracotta', 'ochre', 'sage', 'sky'];
      return {
        style: fill(v.bg ?? 'background'),
        html: `${chrome(v, ctx, 'tr')}
        <div class="abs" style="top:96px; left:44px; right:110px">
          <div class="ov" style="margin-bottom:8px">${esc(s.overline ?? 'Pick one')}</div>
          <div class="fr" style="font-size:38px; line-height:43px; letter-spacing:-.6px">${esc(s.title)}</div>
        </div>
        <div class="abs" style="left:44px; right:44px; top:${s.title.length > 34 ? 270 : 230}px; display:grid; grid-template-columns:1fr 1fr; gap:14px">
          ${s.options.map((o, i) => `<div class="sf" style="border-radius:${R.xl}px; padding:22px 14px; display:flex; flex-direction:column; align-items:center; gap:12px">
            ${iconIn(o.icon, o.accent ?? tones[i], 76)}<span class="fr" style="font-size:20px; line-height:24px; text-align:center">${esc(o.label)}</span></div>`).join('')}
        </div>
        <div class="abs in" style="${footSide(ctx)}; bottom:44px; font-size:14px; font-weight:500">${esc(s.footer ?? 'Ask everyone at the table to choose, and why.')}</div>`,
      };
    },
  },

  // 18. Seizoensstempel
  stamp: {
    kinds: ['question'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const a = v.accent ?? 'ochre';
      return {
        style: fill(v.bg ?? a + 'Soft'),
        html: `${chrome(v, ctx, 'tl')}
        ${decoAt(v.deco ?? 'StarScatter', 'top:96px; right:40px', 1.4)}
        <div class="abs ring sf" style="left:50%; top:110px; transform:translateX(-50%) rotate(-6deg); width:230px; height:230px">
          <div class="ring" style="width:200px; height:200px; box-shadow:inset 0 0 0 2px var(--sd-color-lineStrong); flex-direction:column; gap:6px; text-align:center">
            <span class="ov" style="font-size:10.5px">${esc(s.stampTop ?? 'A question for')}</span>
            <span class="fr6" style="font-size:32px; line-height:34px">${esc(s.stamp ?? 'This season')}</span>
          </div>
        </div>
        <div class="abs" style="left:44px; right:44px; top:380px; text-align:center">${qHtml(q.text.en, [38, 33, 29, 25])}</div>`,
      };
    },
  },

  // ---- Carrouselomslagen en -einden ----

  // 19. Omslag met reuzentitel
  coverGiant: {
    kinds: ['cover'],
    render(s, ctx, v) {
      return {
        style: fill(v.bg ?? ctx.accent + 'Soft'),
        html: `${chrome(v, ctx, 'bl')}
        <div class="abs" style="top:112px; left:44px; right:44px">
          <div class="ov" style="margin-bottom:18px">${esc(s.overline)}</div>
          <div class="fr6" style="font-size:${s.title.length > 34 ? 58 : 68}px; line-height:${s.title.length > 34 ? 62 : 70}px; letter-spacing:-2px">${esc(s.title)}</div>
        </div>
        ${decoAt(s.doodle ?? 'LeafSprig', 'left:44px; bottom:118px', 2.4)}
        <div class="abs" style="right:44px; bottom:40px; display:flex; align-items:center; gap:10px"><span class="in" style="font-weight:600">Swipe</span><span class="ring" style="width:44px; height:44px; ${fill('ink')}">${icon('arrowRight', 24, 'line').replace(INK_RE, 'var(--sd-color-onAccent)')}</span></div>`,
      };
    },
  },

  // 20. Omslag met boog en grote doodle
  coverArch: {
    kinds: ['cover'],
    render(s, ctx, v) {
      return {
        style: fill('background'),
        // Zonder doodle staat het beeldmerk groot in de boog; dan geen tweede logo bovenin.
        html: `${s.doodle ? chrome(v, ctx, 'tl') : pager(ctx)}
        <div class="abs" style="left:-40px; right:-40px; bottom:-200px; height:520px; border-radius:50%; ${fill(ctx.accent + 'Soft')}"></div>
        <div class="abs" style="top:120px; left:44px; right:44px; text-align:center; display:flex; flex-direction:column; align-items:center; gap:16px">
          <div class="ov">${esc(s.overline)}</div>
          <div class="fr" style="font-size:50px; line-height:56px; letter-spacing:-1px">${esc(s.title)}</div>
        </div>
        <div class="abs" style="left:0; right:0; bottom:120px; display:flex; justify-content:center; line-height:0">${s.doodle ? doodle(s.doodle, 2.2) : logo('mark-on-light', { width: 150 })}</div>
        <div class="abs in" style="right:44px; bottom:44px; font-weight:600">Swipe for the questions</div>`,
      };
    },
  },

  // 21. Carrouselitem: groot nummer links
  itemNumber: {
    kinds: ['listItem'],
    render(s, ctx, v) {
      const q = question(s.questionId);
      const st = CATEGORY_STYLE[q.category];
      return {
        style: fill(v.bg ?? 'background'),
        html: `${chrome(v, ctx, 'bl')}
        <div class="abs fr6" style="top:40px; left:30px; font-size:220px; line-height:220px; color:var(--sd-color-${ctx.accent}Soft); letter-spacing:-8px">${s.n}</div>
        <div class="abs" style="top:250px; left:44px; right:44px; display:flex; flex-direction:column; gap:18px">
          ${qHtml(q.text.en, [42, 37, 32, 28])}
          ${q.young?.en ? `<div class="in" style="font-size:16px"><b style="font-weight:600; color:var(--sd-color-ink)">Little ones:</b> ${esc(q.young.en)}</div>` : ''}
        </div>
        <div class="abs" style="right:44px; bottom:36px; line-height:0">${icon(st.icon, 56)}</div>`,
      };
    },
  },

  // 22. Carrouseleinde: opslaan en delen
  endSave: {
    kinds: ['end'],
    render(s, ctx, v) {
      return {
        style: fill('ink'),
        html: `<div class="dz dark">
          <div class="abs" style="top:70px; left:0; right:0; display:flex; justify-content:center">${logo('mark-on-dark', { width: 92 })}</div>
          <div class="abs" style="top:210px; left:50px; right:50px; text-align:center; display:flex; flex-direction:column; gap:18px; align-items:center">
            <div class="fr" style="font-size:42px; line-height:48px">${esc(s.title)}</div>
            <div class="in" style="font-size:17px; line-height:26px">${esc(s.body)}</div>
          </div>
          <div class="abs" style="left:0; right:0; bottom:90px; display:flex; justify-content:center; gap:12px">
            <span class="pill" style="${fill('surface')} color:var(--sd-color-ink)">Save for dinner</span>
            <span class="pill" style="box-shadow:inset 0 0 0 1.5px var(--sd-color-onAccent)">Send to someone at your table</span>
          </div>
          <div class="abs it" style="left:0; right:0; bottom:40px; text-align:center; font-size:15px; color:var(--sd-color-line)">${esc(tokens.slogan)}</div>
        </div>`,
      };
    },
  },
  // ---- Toegevoegd 24 december 2026: meer contrast en beeld in het raster, minder 'tekst op pastel' ----

  // 23. Volle huiskleur met reuzenletters en één groot pictogram dat uit beeld loopt
  bold: {
    kinds: ['question', 'cover'],
    render(s, ctx, v) {
      const q = s.questionId ? question(s.questionId) : null;
      const a = v.accent ?? ctx.accent;
      const text = q ? q.text.en : s.title;
      return {
        style: fill(a),
        html: `${chrome({ ...v, logo: 'tl', solid: a }, ctx)}
        <div class="abs ring" style="width:430px; height:430px; right:-110px; bottom:-130px; ${fill(a + 'Soft')}"></div>
        <div class="abs" style="right:12px; bottom:4px; line-height:0; transform:rotate(-8deg)">${icon(s.icon ?? (q ? CATEGORY_STYLE[q.category].icon : 'chat'), 236)}</div>
        <div class="abs" style="top:112px; left:44px; right:36px">
          <div class="ov" style="margin-bottom:14px; color:${solidInk(a)}">${esc(s.overline ?? s.label ?? 'Ask this tonight')}</div>
          <div class="fr6" style="font-size:${size(text, [62, 54, 45, 37])}px; line-height:${Math.round(size(text, [62, 54, 45, 37]) * 1.1)}px; letter-spacing:-1.4px; color:${solidInk(a)}">${esc(text)}</div>
        </div>`,
      };
    },
  },

  // 24. Veld van grote pictogrammen onder een korte kop: beeld eerst, tekst tweede
  pattern: {
    kinds: ['question', 'cover'],
    render(s, ctx, v) {
      const q = s.questionId ? question(s.questionId) : null;
      const a = v.accent ?? ctx.accent;
      const text = q ? q.text.en : s.title;
      const names = s.icons?.length ? s.icons : [q ? CATEGORY_STYLE[q.category].icon : 'chat', 'chat', 'heart'];
      const cells = Array.from({ length: 12 }, (_, i) => {
        const [row, col] = [Math.floor(i / 4), i % 4];
        const x = -36 + col * 160 + (row % 2 ? -62 : 0);
        return `<span class="abs ring" style="left:${x}px; top:${352 + row * 132}px; width:126px; height:126px; ${fill(i % 3 === 1 ? 'surface' : i % 3 === 2 ? a + 'Soft' : 'background')} transform:rotate(${[-7, 5, -3, 8][(i + row) % 4]}deg)">${icon(names[i % names.length], 88)}</span>`;
      }).join('');
      return {
        style: fill(a),
        html: `<div class="abs" style="left:0; right:0; top:0; height:330px; ${fill(v.bg ?? 'background')}"></div>
        ${chrome({ ...v, logo: 'tl' }, ctx)}${cells}
        <div class="abs" style="top:104px; left:44px; right:44px">
          <div class="ov" style="margin-bottom:10px">${esc(s.overline ?? s.label ?? 'A question for the table')}</div>
          <div class="fr6" style="font-size:${size(text, [50, 44, 38, 32])}px; line-height:${Math.round(size(text, [50, 44, 38, 32]) * 1.12)}px; letter-spacing:-1px">${esc(text)}</div>
        </div>`,
      };
    },
  },

  // 25. Berichtenwisseling: herkenbaar gesprekje als blikvanger
  chat: {
    kinds: ['chat'],
    render(s, ctx, v) {
      const a = v.accent ?? ctx.accent;
      const row = (m) => `<div style="align-self:${m.me ? 'flex-end' : 'flex-start'}; max-width:82%; padding:16px 24px; border-radius:${m.me ? '28px 28px 8px 28px' : '28px 28px 28px 8px'}; ${fill(m.me ? 'ink' : 'surface')} color:var(--sd-color-${m.me ? 'onAccent' : 'ink'}); font-family:var(--sd-font-display); font-weight:500; font-size:30px; line-height:37px">${esc(m.text)}</div>`;
      return {
        style: fill(a),
        html: `${chrome({ ...v, logo: 'tl', solid: a }, ctx)}
        <div class="abs" style="top:112px; left:44px; right:44px">
          <div class="ov" style="color:${solidInk(a)}; margin-bottom:22px">${esc(s.overline ?? 'Every evening')}</div>
          <div style="display:flex; flex-direction:column; gap:14px">${s.messages.map(row).join('')}</div>
        </div>
        ${s.title ? `<div class="abs fr6" style="right:44px; left:150px; bottom:48px; text-align:right; font-size:32px; line-height:37px; letter-spacing:-.6px; color:${solidInk(a)}">${esc(s.title)}</div>` : ''}`,
      };
    },
  },

  // 27. Stap of idee op een zachte kleur per dia, met groot pictogram en cijfer
  stepBig: {
    kinds: ['step'],
    render(s, ctx, v) {
      const tones = ['ochre', 'sky', 'rose', 'sage', 'plum', 'terracotta'];
      const a = tones[(tones.indexOf(v.accent ?? ctx.accent) + s.n - 1 + tones.length) % tones.length];
      return {
        style: fill(a + 'Soft'),
        html: `${chrome({ ...v, logo: 'bl' }, ctx)}
        <div class="abs fr6" style="left:40px; top:34px; font-size:150px; line-height:160px; letter-spacing:-6px; color:var(--sd-color-${a})">${s.n}</div>
        <div class="abs ring" style="right:44px; top:92px; width:164px; height:164px; ${fill('surface')}">${icon(s.icon, 104)}</div>
        <div class="abs" style="left:44px; right:44px; top:292px">
          ${s.label ? `<div class="ov" style="margin-bottom:12px">${esc(s.label)}</div>` : ''}
          ${qHtml(s.title, [48, 42, 36, 31], 'font-weight:600')}
          ${s.body ? `<div class="in" style="font-size:21px; line-height:31px; margin-top:18px; color:var(--sd-color-ink)">${esc(s.body)}</div>` : ''}
        </div>`,
      };
    },
  },

  // 28. Stap met een echte schermopname van de app (content/screens/, fictief gezin)
  screenStep: {
    kinds: ['step'],
    render(s, ctx, v) {
      const tones = ['ochre', 'sky', 'rose', 'sage', 'plum', 'terracotta'];
      const a = tones[(tones.indexOf(v.accent ?? ctx.accent) + s.n - 1 + tones.length) % tones.length];
      const src = `data:image/png;base64,${readFileSync(join(SM_DIR, 'content/screens', `${s.src}.png`)).toString('base64')}`;
      return {
        style: fill(a + 'Soft'),
        html: `${chrome({ ...v, logo: 'bl' }, ctx)}
        <div class="abs" style="left:44px; width:210px; top:84px">
          ${s.label ? `<div class="ov" style="margin-bottom:12px">${esc(s.label)}</div>` : ''}
          ${qHtml(s.title, [38, 34, 30, 27], 'font-weight:600')}
          ${s.body ? `<div class="in" style="font-size:17.5px; line-height:26px; margin-top:16px; color:var(--sd-color-ink)">${esc(s.body)}</div>` : ''}
        </div>
        <div class="abs in" style="left:44px; bottom:84px; width:180px; font-size:12.5px; line-height:18px">Example family, made up for this demo</div>
        <div class="abs lift" style="right:36px; top:76px; width:232px; height:502px; border-radius:36px; overflow:hidden; border:6px solid var(--sd-color-ink); ${fill('surface')}"><img src="${src}" style="width:100%; display:block"></div>`,
      };
    },
  },

  // 26. Toen en nu: twee fictieve antwoorden op dezelfde vraag (voorbeeld uit de app, nooit echte antwoorden)
  thenNow: {
    kinds: ['thenNow'],
    render(s, ctx, v) {
      const a = v.accent ?? ctx.accent;
      const card = (c, tone, style) => `<div class="abs sf lift" style="${style}; width:392px; border-radius:${R.xl}px; padding:22px 26px">
          <span class="pill" style="${fill(tone + 'Soft')} padding:5px 14px; font-size:14px">${esc(c.when)}</span>
          <div class="it" style="font-size:29px; line-height:36px; margin-top:12px">${esc(c.text)}</div></div>`;
      return {
        style: fill(a),
        html: `${chrome({ ...v, logo: 'tl', solid: a }, ctx)}
        <div class="abs" style="top:104px; left:44px; right:44px">
          <div class="ov" style="color:${solidInk(a)}; margin-bottom:10px">${esc(s.overline ?? 'Same question')}</div>
          <div class="fr6" style="font-size:42px; line-height:47px; letter-spacing:-1px; color:${solidInk(a)}">${esc(s.questionText ?? question(s.questionId).text.en)}</div>
        </div>
        ${card(s.then, 'ochre', 'left:36px; top:282px; transform:rotate(-2deg)')}
        ${card(s.now, 'sky', 'right:36px; top:452px; transform:rotate(1.5deg)')}
        <div class="abs in" style="right:44px; bottom:26px; font-size:13px; color:${solidInk(a)}">${esc(s.note ?? 'A made-up example')}</div>`,
      };
    },
  },
};

/** Omslag van een Reel (9:16): de haak groot in het midden, binnen de 3:4-uitsnede van het profielraster. */
export function reelCover({ text, icon: name, accent, size: fixed }) {
  const s = fixed ?? size(text, [48, 44, 38, 33]);
  return {
    style: fill(accent) + 'padding:0',
    html: `<div class="abs ring" style="width:230px; height:230px; right:-46px; bottom:52px; ${fill(accent + 'Soft')}"></div>
    <div class="abs" style="right:18px; bottom:88px; line-height:0; transform:rotate(-8deg)">${icon(name, 124)}</div>
    <div class="abs" style="left:26px; right:22px; top:100px">
      <div style="line-height:0; margin-bottom:20px">${logo(accent === 'plum' ? 'horizontal-mono-light' : 'horizontal-mono-dark', { height: 33 })}</div>
      <div class="fr6" style="font-size:${s}px; line-height:${Math.round(s * 1.1)}px; letter-spacing:-1.2px; color:${solidInk(accent)}">${esc(text).replace(/\n/g, '<br>')}</div>
    </div>`,
  };
}

/** Templates die bij een slidetype passen (de bestaande templates in templates.mjs tellen mee als 'classic'). */
export function designsFor(kind) {
  return Object.entries(DESIGNS).filter(([, d]) => d.kinds.includes(kind)).map(([n]) => n);
}
