// HTML-sjablonen voor feedposts (4:5), Stories en Reel-frames (9:16).
// Regels: kleuren alleen via var(--sd-color-*), lettertypen alleen Fraunces/Inter uit de Brand Kit,
// beeld alleen via icon()/doodle()/logo(). Het logo komt altijd als bestand uit brand/logo/svg/; het woordmerk wordt nooit zelf gezet. 'validate' controleert dat hier geen kleurcodes staan.
import { brandCss, category, CATEGORY_STYLE, doodle, icon, logo, question, tokens } from './brand.mjs';
import { designCss, DESIGNS } from './designs.mjs';

export const FORMATS = {
  feed: { width: 540, height: 675, scale: 2 }, // 1080×1350
  story: { width: 360, height: 640, scale: 3 }, // 1080×1920, zelfde ontwerpmaat als de deelkaart van de app
};

export const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function shadow(name) {
  const s = tokens.shadows[name];
  const hex = s.shadowColor.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `0 ${s.shadowOffset.height}px ${s.shadowRadius}px rgba(${r}, ${g}, ${b}, ${s.shadowOpacity})`;
}

const t = tokens.typography;
const BASE_CSS = `
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--sd-color-background); }
body { -webkit-font-smoothing: antialiased; text-rendering: geometricPrecision; }
.card { position: relative; overflow: hidden; background: var(--sd-color-background); color: var(--sd-color-ink);
  font-family: var(--sd-font-body); display: flex; flex-direction: column; }
.feed { width: ${FORMATS.feed.width}px; height: ${FORMATS.feed.height}px; padding: 40px 44px 40px; }
.story { width: ${FORMATS.story.width}px; height: ${FORMATS.story.height}px; padding: 84px 32px 84px; justify-content: space-between; }
.brand { display: flex; align-items: center; gap: 10px; position: relative; z-index: 2; }
.pager { margin-left: auto; font-size: 12px; font-weight: 500; color: var(--sd-color-inkMuted); letter-spacing: 0.5px; }
.overline { font-weight: 600; font-size: ${t.overline.fontSize + 1}px; line-height: ${t.overline.lineHeight + 2}px;
  letter-spacing: ${t.overline.letterSpacing}px; text-transform: uppercase; color: var(--sd-color-terracotta); }
.q { font-family: var(--sd-font-display); font-weight: 500; letter-spacing: -0.5px; color: var(--sd-color-ink); }
.italic { font-family: var(--sd-font-display); font-style: italic; font-weight: 400; }
.body { font-size: 18px; line-height: 27px; color: var(--sd-color-inkSoft); }
.caption { font-size: ${t.caption.fontSize}px; line-height: ${t.caption.lineHeight}px; color: var(--sd-color-inkMuted); }
.label { font-weight: 500; font-size: ${t.label.fontSize}px; line-height: ${t.label.lineHeight}px; color: var(--sd-color-inkSoft); }
.middle { flex: 1; display: flex; flex-direction: column; justify-content: center; gap: 18px; position: relative; z-index: 2; }
.foot { display: flex; align-items: center; justify-content: space-between; position: relative; z-index: 2; }
.chip { display: inline-flex; align-items: center; gap: 8px; padding: 6px 14px 6px 6px; border-radius: ${tokens.radii.pill}px; background: var(--sd-color-surface); box-shadow: ${shadow('soft')}; }
.blob { display: flex; align-items: center; justify-content: center; border-radius: ${tokens.radii.pill}px; }
.panel { background: var(--sd-color-surface); border-radius: ${tokens.radii.xl}px; box-shadow: ${shadow('soft')}; }
.corner { position: absolute; top: 0; right: 0; z-index: 1; }
.center { align-items: center; text-align: center; }
`;

// ---- Bouwstenen ------------------------------------------------------------

export const brandRow = (pager) =>
  `<div class="brand">${logo('horizontal-on-light', { height: 36 })}${pager ? `<span class="pager">${pager}</span>` : ''}</div>`;

export const bg = (name) => `background: var(--sd-color-${name});`;

export function qSize(text, sizes = [46, 40, 34, 29]) {
  const n = text.length;
  return n <= 45 ? sizes[0] : n <= 75 ? sizes[1] : n <= 105 ? sizes[2] : sizes[3];
}

export function qText(text, sizes) {
  const size = qSize(text, sizes);
  return `<div class="q" style="font-size:${size}px; line-height:${Math.round(size * 1.18)}px">${esc(text)}</div>`;
}

export function categoryChip(catId) {
  const cat = category(catId);
  const style = CATEGORY_STYLE[catId];
  return `<span class="chip"><span class="blob" style="width:34px;height:34px;${bg(style.accent + 'Soft')}">${icon(style.icon, 24)}</span>
    <span class="label">${esc(cat.name.en)}</span></span>`;
}

export function iconBlob(name, accent, size = 96) {
  return `<span class="blob" style="width:${size}px;height:${size}px;${bg(accent + 'Soft')}">${icon(name, Math.round(size * 0.62))}</span>`;
}

/** Stellingen: 'Statement: x. Agree or disagree?' → 'X.' (de vraag zelf blijft letterlijk in de caption). */
export function statementCore(text) {
  const core = text.replace(/^Statement:\s*/, '').replace(/\s*Agree or disagree\?$/, '');
  return core.charAt(0).toUpperCase() + core.slice(1);
}

// ---- Feed-slides -----------------------------------------------------------

const slides = {
  question(s, ctx) {
    const q = question(s.questionId);
    const style = CATEGORY_STYLE[q.category];
    const deco = s.doodle ? `<div class="corner" style="top:28px; right:30px">${doodle(s.doodle, 1.3)}</div>` : `<div class="corner">${doodle('SunCorner', 1.9)}</div>`;
    return {
      style: s.background ? bg(s.background) : '',
      html: `${deco}${brandRow(ctx.pager)}
      <div class="middle">
        <div class="overline">${esc(s.label ?? 'A question for the table')}</div>
        ${qText(q.text.en)}
        ${doodle('Squiggle', 0.95)}
      </div>
      <div class="foot">${categoryChip(q.category)}${s.background ? iconBlob(style.icon, style.accent, 64).replace(style.accent + 'Soft', 'surface') : iconBlob(style.icon, style.accent, 64)}</div>`,
    };
  },

  dilemma(s, ctx) {
    const q = question(s.questionId);
    const opt = (o) => `<div class="panel" style="flex:1; padding:26px 18px 24px; display:flex; flex-direction:column; align-items:center; gap:16px">
        ${iconBlob(o.icon, o.accent, 104)}
        <div class="q" style="font-size:26px; line-height:30px; text-align:center">${esc(o.label)}</div></div>`;
    return {
      html: `<div class="corner">${doodle('SunCorner', 1.9)}</div>${brandRow(ctx.pager)}
      <div class="middle" style="gap:26px">
        <div class="overline">Would you rather</div>
        ${qText(q.text.en, [38, 34, 30, 27])}
        <div style="display:flex; gap:14px; align-items:center">
          ${opt(s.options[0])}
          <span class="italic" style="font-size:22px; color:var(--sd-color-inkMuted)">or</span>
          ${opt(s.options[1])}
        </div>
      </div>
      <div class="foot">${categoryChip(q.category)}<span class="caption">Pick a side. Then ask why.</span></div>`,
    };
  },

  statement(s, ctx) {
    const q = question(s.questionId);
    const pill = (label, filled) =>
      `<span style="padding:12px 26px; border-radius:${tokens.radii.pill}px; font-weight:600; font-size:16px;
        ${filled ? 'background:var(--sd-color-ink); color:var(--sd-color-onAccent);' : 'background:var(--sd-color-surface); color:var(--sd-color-ink); box-shadow:inset 0 0 0 1.5px var(--sd-color-ink);'}">${label}</span>`;
    return {
      style: bg('ochreSoft'),
      html: `${brandRow(ctx.pager)}
      <div class="middle" style="gap:22px">
        <div style="display:flex; gap:10px">${(s.icons ?? []).map((n) => iconBlob(n, 'ochre', 78).replace('ochreSoft', 'surface')).join('')}</div>
        <div class="overline">Statement</div>
        ${qText(statementCore(q.text.en), [48, 42, 36, 30])}
        <div style="display:flex; gap:12px; margin-top:6px">${pill('Agree', true)}${pill('Disagree', false)}</div>
      </div>
      <div class="foot">${categoryChip(q.category)}<span class="caption">One minute each to convince the table.</span></div>`,
    };
  },

  slogan() {
    // Het volledige logo (beeldmerk, naam en slogan) als merkpost; geen tweede logo in de kop.
    return {
      html: `<div class="middle center" style="gap:34px">
        ${logo('full-on-light', { width: 330 })}
        ${doodle('HeartTrail', 0.8)}
      </div>
      <div class="foot" style="justify-content:center"><span class="caption">One question at the table. Every evening.</span></div>`,
    };
  },

  cover(s, ctx) {
    return {
      style: bg(ctx.accent + 'Soft'),
      html: `${brandRow(ctx.pager)}
      <div class="middle" style="gap:22px">
        <div class="overline">${esc(s.overline)}</div>
        <div class="q" style="font-size:52px; line-height:58px; letter-spacing:-0.8px">${esc(s.title)}</div>
        ${doodle('Squiggle', 0.95)}
      </div>
      <div class="foot" style="align-items:flex-end">
        <div style="transform-origin:left bottom">${doodle(s.doodle ?? 'TableScene', s.doodle === 'TableScene' || !s.doodle ? 1.2 : 2)}</div>
        <span class="label" style="display:flex; align-items:center; gap:6px">Swipe ${icon('arrowRight', 22, 'line')}</span>
      </div>`,
    };
  },

  listItem(s, ctx) {
    const q = question(s.questionId);
    const style = CATEGORY_STYLE[q.category];
    const accent = ctx.accent ?? style.accent;
    const young = q.young?.en
      ? `<div class="panel" style="padding:16px 20px; display:flex; gap:14px; align-items:center">${icon('teddy', 30)}
          <div><div class="overline" style="color:var(--sd-color-inkMuted)">For little ones</div><div class="label" style="font-size:16px; color:var(--sd-color-ink)">${esc(q.young.en)}</div></div></div>`
      : '';
    return {
      html: `${brandRow(ctx.pager)}
      <div class="middle" style="gap:22px">
        <span class="blob" style="width:76px; height:76px; ${bg(accent + 'Soft')}; font-family:var(--sd-font-display); font-weight:600; font-size:38px">${s.n}</span>
        ${qText(q.text.en, [44, 38, 33, 28])}
        ${young}
      </div>
      <div class="foot">${categoryChip(q.category)}${icon(style.icon, 44)}</div>`,
    };
  },

  step(s, ctx) {
    return {
      html: `${brandRow(ctx.pager)}
      <div class="middle" style="gap:22px">
        ${iconBlob(s.icon, ctx.accent, 112)}
        <div class="overline">Step ${s.n}</div>
        <div class="q" style="font-size:40px; line-height:46px">${esc(s.title)}</div>
        <div class="body">${esc(s.body)}</div>
      </div>
      <div class="foot"><span></span>${doodle('Squiggle', 0.6)}</div>`,
    };
  },

  end(s, ctx) {
    return {
      style: bg(ctx.accent + 'Soft'),
      html: `${brandRow(ctx.pager)}
      <div class="middle center" style="gap:22px">
        ${logo('mark-on-light', { width: 96 })}
        <div class="q" style="font-size:42px; line-height:48px">${esc(s.title)}</div>
        <div class="body" style="max-width:400px">${esc(s.body)}</div>
        ${doodle('HeartTrail', 0.7)}
      </div>
      <div class="foot" style="justify-content:center"><span class="italic" style="font-size:17px; color:var(--sd-color-inkSoft)">${esc(tokens.slogan)}</span></div>`,
    };
  },

  young(s, ctx) {
    const q = question(s.questionId);
    const style = CATEGORY_STYLE[q.category];
    const card = (overline, text, ic, accentBg) => `<div class="panel" style="padding:24px 26px; display:flex; gap:18px; align-items:flex-start; ${accentBg ? bg(accentBg) + 'box-shadow:none;' : ''}">
        <span style="flex:none">${icon(ic, 44)}</span>
        <div style="display:flex; flex-direction:column; gap:8px"><div class="overline">${overline}</div>${qText(text, [30, 27, 24, 22])}</div></div>`;
    return {
      html: `${brandRow(ctx.pager)}
      <div class="middle" style="gap:18px">
        <div class="q" style="font-size:34px; line-height:40px">One question, two sizes.</div>
        ${card('For everyone', q.text.en, 'family', null)}
        ${card('For little ones', q.young.en, 'teddy', style.accent + 'Soft')}
      </div>
      <div class="foot">${categoryChip(q.category)}<span class="caption">Every question has a simpler version.</span></div>`,
    };
  },

  followups(s, ctx) {
    const q = question(s.questionId);
    const ups = q.followUps.en;
    return {
      html: `${brandRow(ctx.pager)}
      <div class="middle" style="gap:16px">
        <div class="overline">Keep talking a little longer</div>
        <div class="italic" style="font-size:22px; line-height:29px; color:var(--sd-color-inkSoft)">${esc(q.text.en)}</div>
        ${ups
          .map(
            (u) => `<div class="panel" style="padding:20px 22px; display:flex; gap:16px; align-items:center">
              <span class="blob" style="flex:none; width:52px; height:52px; ${bg(ctx.accent + 'Soft')}">${icon('chat', 30)}</span>
              ${qText(u, [27, 25, 23, 21])}</div>`,
          )
          .join('')}
      </div>
      <div class="foot"><span class="caption">Follow-up questions are never required.</span>${doodle('Swirl', 1)}</div>`,
    };
  },

  manifest(s, ctx) {
    return {
      html: `<div class="corner">${doodle('SunCorner', 1.9)}</div>${brandRow(ctx.pager)}
      <div class="middle" style="gap:10px">
        <div class="overline" style="margin-bottom:10px">${esc(s.overline)}</div>
        ${s.lines.map((l) => `<div class="q" style="font-size:52px; line-height:60px; letter-spacing:-0.8px">${esc(l)}</div>`).join('')}
        <div style="margin:16px 0 6px">${doodle('Squiggle', 0.95)}</div>
        <div class="italic" style="font-size:28px; line-height:36px; color:var(--sd-color-terracotta)">${esc(s.closing)}</div>
      </div>
      <div class="foot"><span></span>${doodle('TableScene', 0.7)}</div>`,
    };
  },
};

// ---- Story (9:16): de deelkaart van de app, met extra ruimte voor de Instagram-interface -------

export function storyCard({ label, text, invite }) {
  const size = text.length > 110 ? 26 : text.length > 70 ? 30 : 34;
  return {
    style: '',
    html: `<div class="corner">${doodle('SunCorner', 1.6)}</div>
    <div class="brand">${logo('horizontal-on-light', { height: 44 })}</div>
    <div style="display:flex; flex-direction:column; gap:16px">
      <div class="overline">${esc(label)}</div>
      <div class="q" style="font-size:${size}px; line-height:${Math.round(size * 1.22)}px; letter-spacing:-0.3px">${esc(text)}</div>
      ${doodle('Squiggle', 0.8)}
    </div>
    <div style="display:flex; flex-direction:column; align-items:center; gap:8px">
      ${doodle('TableScene', 0.8)}
      <div class="italic" style="font-size:15px; color:var(--sd-color-inkSoft)">${esc(tokens.slogan)}</div>
      ${doodle('HeartTrail', 0.5)}
      <div class="caption" style="color:var(--sd-color-inkSoft); text-align:center">${esc(invite)}</div>
    </div>`,
  };
}

// ---- Reel-frames (9:16) ----------------------------------------------------

const reelScenes = {
  title: (s) => `<div style="flex:1; display:flex; flex-direction:column; justify-content:center; gap:18px">
      ${s.overline ? `<div class="overline">${esc(s.overline)}</div>` : ''}
      <div class="q" style="font-size:${s.size ?? 40}px; line-height:${Math.round((s.size ?? 40) * 1.15)}px; letter-spacing:-0.6px">${esc(s.text)}</div>
      ${s.doodle ? doodle(s.doodle, s.doodleScale ?? 1) : ''}</div>`,
  question: (s) => {
    const q = question(s.questionId);
    const text = s.young ? q.young.en : q.text.en;
    return `<div style="flex:1; display:flex; flex-direction:column; justify-content:center; gap:18px">
      <div class="overline">${esc(s.overline ?? 'A question for the table')}</div>
      ${qText(text, [36, 32, 28, 25])}
      ${doodle('Squiggle', 0.8)}
      ${s.note ? `<div class="label" style="margin-top:8px">${esc(s.note)}</div>` : ''}</div>`;
  },
  dilemma: (s) => {
    const q = question(s.questionId);
    const opt = (o) => `<div class="panel" style="flex:1; padding:18px 10px; display:flex; flex-direction:column; align-items:center; gap:10px">
      ${iconBlob(o.icon, o.accent, 72)}<div class="q" style="font-size:19px; line-height:23px; text-align:center">${esc(o.label)}</div></div>`;
    return `<div style="flex:1; display:flex; flex-direction:column; justify-content:center; gap:22px">
      <div class="overline">${esc(s.overline ?? 'Would you rather')}</div>
      ${qText(q.text.en, [30, 27, 24, 22])}
      <div style="display:flex; gap:10px; align-items:center">${opt(s.options[0])}<span class="italic" style="font-size:18px; color:var(--sd-color-inkMuted)">or</span>${opt(s.options[1])}</div>
      ${s.timer ? `<div class="label" style="display:flex; align-items:center; gap:8px">${icon('hourglass', 24)} ${esc(s.timer)}</div>` : ''}</div>`;
  },
  followup: (s) => {
    const q = question(s.questionId);
    const shown = q.followUps.en.slice(0, s.count);
    return `<div style="flex:1; display:flex; flex-direction:column; justify-content:center; gap:14px">
      <div class="overline">Keep talking a little longer</div>
      <div class="italic" style="font-size:18px; line-height:24px; color:var(--sd-color-inkSoft)">${esc(q.text.en)}</div>
      ${shown.map((u) => `<div class="panel" style="padding:14px 16px; display:flex; gap:12px; align-items:center">${icon('chat', 26)}<div class="q" style="font-size:19px; line-height:24px">${esc(u)}</div></div>`).join('')}</div>`;
  },
  table: (s) => `<div style="flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:22px; text-align:center">
      ${doodle('TableScene', s.scale ?? 1.4)}
      ${s.text ? `<div class="q" style="font-size:${s.size ?? 32}px; line-height:${Math.round((s.size ?? 32) * 1.2)}px">${esc(s.text)}</div>` : ''}
      ${s.italic ? `<div class="italic" style="font-size:22px; line-height:28px; color:var(--sd-color-inkSoft)">${esc(s.italic)}</div>` : ''}</div>`,
  year: (s) => `<div style="flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:18px; text-align:center">
      <div class="overline">${esc(s.overline ?? '')}</div>
      <div style="font-family:var(--sd-font-display); font-weight:600; font-size:96px; line-height:100px; letter-spacing:-2px">${esc(s.year)}</div>
      ${s.text ? `<div class="italic" style="font-size:22px; color:var(--sd-color-inkSoft)">${esc(s.text)}</div>` : ''}
      ${doodle(s.doodle ?? 'HeartTrail', 0.7)}</div>`,
  end: () => `<div style="flex:1; display:flex; flex-direction:column; justify-content:center; align-items:center; gap:20px; text-align:center">
      ${logo('full-on-light', { width: 232 })}
      ${doodle('HeartTrail', 0.6)}
      <div class="caption" style="color:var(--sd-color-inkSoft)">Follow for a question a day.</div></div>`,
};

export function reelFrame(scene) {
  const render = reelScenes[scene.type];
  if (!render) throw new Error(`Onbekende Reel-scène: ${scene.type}`);
  return {
    style: scene.background ? bg(scene.background) : '',
    html: `<div class="corner">${doodle('SunCorner', 1.6)}</div>
      <div class="brand">${logo('horizontal-on-light', { height: 34 })}</div>
      ${render(scene)}`,
  };
}

// ---- Pagina ----------------------------------------------------------------

export function feedSlide(slide, ctx) {
  // Een gekozen template uit designs.mjs; zonder 'design' (of 'classic') de oorspronkelijke compositie.
  if (slide.design && slide.design !== 'classic') {
    const d = DESIGNS[slide.design];
    if (!d) throw new Error(`Onbekend template: ${slide.design}`);
    if (!d.kinds.includes(slide.type)) throw new Error(`Template ${slide.design} past niet bij slidetype ${slide.type}`);
    return d.render(slide, ctx, slide.v ?? {});
  }
  const render = slides[slide.type];
  if (!render) throw new Error(`Onbekend slidetype: ${slide.type}`);
  return render(slide, ctx);
}

export function page({ format, style = '', html }) {
  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><style>${brandCss()}${BASE_CSS}${designCss()}</style></head>
<body><div class="card ${format}" style="${style}">${html}</div></body></html>`;
}
