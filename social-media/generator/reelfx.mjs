// Geanimeerde Reels: elke Reel wordt één HTML-pagina met CSS-animaties (tekst per woord, pop, wipe,
// tekenen, schuiven) en wisselende scène-overgangen. render.mjs zet de animaties stil en fotografeert
// ze beeld voor beeld (30 fps); ffmpeg maakt er een mp4 van. Geen muziek: zie content/REELS.md.
// Regels: kleuren via var(--sd-color-*), lettertypen via var(--sd-font-*), beeld alleen uit brand/.
// Veilige zone (Instagram-interface): tekst binnen 84px boven en 150px onder, 44px rechts (logische px, 360×640).
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { CATEGORY_STYLE, doodle, icon, logo, question, SM_DIR } from './brand.mjs';
import { esc, shadow } from './templates.mjs';

export const FPS = 30;
export const OVERLAP = 0.5; // seconden overlap tussen scènes (gelijk aan de preview-speler)
const ENTRANCES = ['fade', 'up', 'wipe', 'zoom', 'slide', 'circle'];
const AUTO_BGS = ['background', 'ochreSoft', 'surface', 'sageSoft', 'roseSoft', 'skySoft', 'plumSoft'];
const CORNERS = ['SunCorner', 'SparkleCluster', 'StarScatter', 'Swirl', 'HeartTrail'];

export function reelCss() {
  return `
.reel { position:relative; width:360px; height:640px; overflow:hidden; padding:0 !important; }
.sc { position:absolute; inset:0; overflow:hidden; display:flex; flex-direction:column; }
.sc .body { position:absolute; left:28px; right:44px; top:84px; bottom:150px; display:flex; flex-direction:column; justify-content:center; gap:16px; }
.sc .lg { position:absolute; top:40px; left:28px; line-height:0; }
.sc .rc { position:absolute; line-height:0; }
.sc.dark { background:var(--sd-color-ink); }
.sc.dark .fr, .sc.dark .fr6 { color:var(--sd-color-onAccent); }
.sc.dark .in { color:var(--sd-color-line); }
.sc.dark .it { color:var(--sd-color-onAccent); }
.sc.dark .ov { color:var(--sd-color-ochre); }
.sc.solid.lt .fr, .sc.solid.lt .fr6, .sc.solid.lt .ov { color:var(--sd-color-onAccent); }
.sc.solid:not(.lt) .ov { color:var(--sd-color-ink); }
.w { display:inline-block; white-space:pre; }
.bar { height:6px; border-radius:3px; background:var(--sd-color-line); overflow:hidden; }
.bar > i { display:block; height:100%; background:var(--sd-color-terracotta); transform-origin:left center; }
@keyframes in-fade { from { opacity:0 } to { opacity:1 } }
@keyframes in-up { from { transform:translateY(100%) } to { transform:none } }
@keyframes in-slide { from { transform:translateX(100%) } to { transform:none } }
@keyframes in-zoom { from { opacity:0; transform:scale(1.12) } to { opacity:1; transform:none } }
@keyframes in-wipe { from { clip-path:inset(0 0 100% 0) } to { clip-path:inset(0 0 0 0) } }
@keyframes in-circle { from { clip-path:circle(0% at 50% 55%) } to { clip-path:circle(120% at 50% 55%) } }
@keyframes out-hide { from { visibility:visible } to { visibility:hidden } }
@keyframes rise { from { opacity:0; transform:translateY(18px) } to { opacity:1; transform:none } }
@keyframes drop { from { opacity:0; transform:translateY(-22px) rotate(-4deg) } to { opacity:1; transform:none } }
@keyframes pop { 0% { opacity:0; transform:scale(.4) } 70% { opacity:1; transform:scale(1.08) } 100% { transform:scale(1) } }
@keyframes stamp { 0% { opacity:0; transform:scale(1.8) rotate(-12deg) } 100% { opacity:1; transform:scale(1) rotate(-4deg) } }
@keyframes draw { from { clip-path:inset(0 100% 0 0) } to { clip-path:inset(0 0 0 0) } }
@keyframes fromL { from { opacity:0; transform:translateX(-60px) } to { opacity:1; transform:none } }
@keyframes fromR { from { opacity:0; transform:translateX(60px) } to { opacity:1; transform:none } }
@keyframes bob { 0%,100% { transform:translateY(0) } 50% { transform:translateY(-6px) } }
@keyframes spin { from { transform:rotate(0) } to { transform:rotate(8deg) } }
@keyframes pan { from { transform:translateY(0) } to { transform:translateY(var(--pan)) } }
@keyframes shrink { from { transform:scaleX(1) } to { transform:scaleX(0) } }
@keyframes beat { 0%,100% { transform:scale(1) } 50% { transform:scale(1.06) } }
`;
}

const anim = (name, dur, delay, ease = 'cubic-bezier(.2,.8,.2,1)', extra = 'both') => `animation:${name} ${dur}s ${ease} ${delay.toFixed(2)}s ${extra};`;
const fill = (n) => `background:var(--sd-color-${n});`;

/** Tekst die woord voor woord binnenkomt. Een \n in de tekst dwingt een nieuwe regel af. */
function words(text, t0, { step = 0.07, kind = 'rise' } = {}) {
  return esc(text)
    .split(/(\s+)/)
    .map((w, i) => (/^\s+$/.test(w) ? (w.includes('\n') ? '<br>' : w) : `<span class="w" style="${anim(kind, 0.5, t0 + (i / 2) * step)}">${w}</span>`))
    .join('');
}
const big = (text, t0, sizes = [44, 38, 32, 28], opt) => {
  const s = text.length < 28 ? sizes[0] : text.length < 48 ? sizes[1] : text.length < 75 ? sizes[2] : sizes[3];
  return `<div class="fr" style="font-size:${s}px; line-height:${Math.round(s * 1.14)}px; letter-spacing:${s > 40 ? -1 : -0.5}px">${words(text, t0, opt)}</div>`;
};
const ov = (text, t0) => (text ? `<div class="ov" style="${anim('rise', 0.5, t0)}">${esc(text)}</div>` : '');

// ---- Scènes: elk geeft de inhoud van .body terug; t = starttijd van de scène -------------------
const SCENES = {
  hook: (s, t) => `${s.icon ? `<span class="ring" style="width:96px; height:96px; ${fill((s.accent ?? 'terracotta') + 'Soft')} ${anim('pop', 0.6, t + 0.05)}"><span style="line-height:0; ${anim('beat', 1.6, t + 0.7, 'ease-in-out', 'infinite')}">${icon(s.icon, 58)}</span></span>` : ''}${ov(s.overline, t + 0.1)}${big(s.text, t + 0.05, s.size ? Array(4).fill(s.size) : [50, 44, 36, 30], { step: 0.09 })}
    ${s.doodle ? `<div style="${anim('draw', 0.9, t + 0.8, 'ease-out')}; line-height:0">${doodle(s.doodle, 1)}</div>` : ''}`,
  title: (s, t) => SCENES.hook(s, t),
  question: (s, t) => {
    const q = question(s.questionId);
    const text = s.young ? q.young.en : q.text.en;
    const st = CATEGORY_STYLE[q.category] ?? { accent: 'terracotta', icon: 'question' };
    const squig = `<div style="${anim('draw', 0.8, t + 0.6 + text.split(' ').length * 0.035, 'ease-out')}; line-height:0">${doodle('Squiggle', 0.8)}</div>`;
    const note = s.note ? `<div class="in" style="font-size:15px; ${anim('rise', 0.5, t + 1.6)}">${esc(s.note)}</div>` : '';
    const badge = (d) => `<span class="ring" style="width:${d}px; height:${d}px; ${fill(st.accent + 'Soft')} ${anim('pop', 0.6, t + 0.1)}">${icon(st.icon, Math.round(d * 0.6))}</span>`;
    switch (s.layout) {
      case 'card': // tekst op een kaart die binnenvalt
        return `<div style="padding:26px 22px; border-radius:28px; display:flex; flex-direction:column; gap:14px; ${fill('surface')} box-shadow:${shadow('lifted')}; ${anim('drop', 0.7, t + 0.1)}">
          ${ov(s.overline ?? 'A question for the table', t + 0.3)}${big(text, t + 0.45, [38, 33, 28, 25])}${squig}</div>${note}`;
      case 'center': // gecentreerd, met categoriepictogram
        return `<div style="display:flex; flex-direction:column; align-items:center; text-align:center; gap:16px">${badge(84)}
          ${ov(s.overline ?? 'A question for the table', t + 0.25)}${big(text, t + 0.4, [40, 35, 30, 26])}${squig}${note}</div>`;
      case 'low': // groot pictogram boven, vraag laag in beeld
        return `<div style="flex:1"></div>${badge(120)}<div style="flex:.4"></div>
          ${ov(s.overline ?? 'A question for the table', t + 0.3)}${big(text, t + 0.45, [42, 36, 30, 27])}${note}`;
      default:
        return `${ov(s.overline ?? 'A question for the table', t + 0.15)}${big(text, t + 0.35)}${squig}${note}`;
    }
  },
  dilemma: (s, t, sc) => {
    const q = question(s.questionId);
    const opt = (o, k) => `<div style="flex:1; display:flex; flex-direction:column; align-items:center; gap:10px; padding:18px 8px; border-radius:22px; ${fill('surface')} ${anim(k ? 'fromR' : 'fromL', 0.6, t + 0.9 + k * 0.25)}">
        <span class="ring" style="width:72px; height:72px; ${fill(o.accent + 'Soft')} ${anim('pop', 0.6, t + 1.2 + k * 0.25)}">${icon(o.icon, 44)}</span>
        <div class="fr" style="font-size:19px; line-height:23px; text-align:center">${esc(o.label)}</div></div>`;
    return `${ov(s.overline ?? 'Would you rather', t + 0.1)}
      ${big(q.text.en, t + 0.25, [32, 28, 25, 22], { step: 0.05 })}
      <div style="display:flex; gap:10px; align-items:center">${opt(s.options[0], 0)}
        <span class="ring it" style="width:38px; height:38px; flex:none; ${fill('ink')} color:var(--sd-color-onAccent); font-size:16px; ${anim('pop', 0.5, t + 1.5)}">or</span>${opt(s.options[1], 1)}</div>
      ${s.noTimer ? '' : `<div class="bar" style="${anim('rise', 0.4, t + 1.6)}"><i style="${anim('shrink', Math.max(1, sc.dur - 2), t + 1.8, 'linear')}"></i></div>`}`;
  },
  followup: (s, t, sc) => {
    const q = question(s.questionId);
    const shown = q.followUps.en.slice(0, s.count ?? 1);
    // Alleen de nieuwste vraag animeert; de eerdere staan er al (de scènes lopen in elkaar over).
    return `<div class="ov">Keep talking a little longer</div>
      <div class="it in" style="font-size:18px; line-height:24px">${esc(q.text.en)}</div>
      ${shown.map((u, i) => {
        const isNew = i === shown.length - 1 && !sc.continued;
        return `<div style="display:flex; gap:12px; align-items:center; padding:14px 16px; border-radius:20px; ${fill('surface')} ${isNew ? anim('pop', 0.55, t + 0.25) : ''}">
          <span style="line-height:0; flex:none">${icon('chat', 26)}</span><div class="fr" style="font-size:19px; line-height:24px">${isNew ? words(u, t + 0.45, { step: 0.05 }) : esc(u)}</div></div>`;
      }).join('')}`;
  },
  // Vroeger de ovale tafelillustratie (uit de Brand Kit verwijderd, 2026-12-09); nu het officiële beeldmerk.
  table: (s, t, sc) => `<div style="display:flex; flex-direction:column; align-items:center; gap:22px; text-align:center">
      <div style="line-height:0; ${anim('pop', 0.7, t + 0.1)}"><div style="${anim('bob', 3, t + 0.8, 'ease-in-out', 'infinite')}">${logo(sc.dark ? 'mark-on-dark' : 'mark-on-light', { width: Math.round(96 * (s.scale ?? 1.4)) })}</div></div>
      ${s.text ? `<div class="fr" style="font-size:${s.size ?? 34}px; line-height:${Math.round((s.size ?? 34) * 1.2)}px">${words(s.text, t + 0.25)}</div>` : ''}
      ${s.italic ? `<div class="it in" style="font-size:22px; line-height:28px">${words(s.italic, t + 0.6, { step: 0.06 })}</div>` : ''}</div>`,
  year: (s, t) => `<div style="display:flex; flex-direction:column; align-items:center; gap:16px; text-align:center">
      ${ov(s.overline, t + 0.1)}
      <div class="fr6" style="font-size:104px; line-height:108px; letter-spacing:-3px; ${anim('stamp', 0.6, t + 0.25)}">${esc(s.year)}</div>
      ${s.text ? `<div class="it in" style="font-size:22px; line-height:28px">${words(s.text, t + 0.8)}</div>` : ''}
      <div style="line-height:0; ${anim('draw', 0.8, t + 1.2, 'ease-out')}">${doodle(s.doodle ?? 'HeartTrail', 0.7)}</div></div>`,
  // Herkenbare situatie of spelregels: titel, daarna regels die één voor één binnenkomen (over de hele scène verdeeld).
  lines: (s, t, sc) => {
    const n = s.lines.length;
    const gap = Math.max(0.55, (sc.dur - 1.6) / (n + (s.punch ? 1 : 0)));
    const mark = (i) => (s.numbered ? `<span class="ring" style="width:30px; height:30px; flex:none; ${fill('terracottaSoft')} font-size:14px">${i + 1}</span>`
      : `<span style="line-height:0; flex:none">${icon(s.icons?.[i] ?? s.icon ?? 'check', 26)}</span>`);
    return `${ov(s.overline, t + 0.05)}${big(s.title, t + 0.1, [36, 32, 28, 25], { step: 0.06 })}
      <div style="display:flex; flex-direction:column; gap:10px">${s.lines.map((l, i) => `<div style="display:flex; gap:12px; align-items:center; padding:11px 14px; border-radius:18px; ${fill('surface')} ${anim('pop', 0.5, t + 0.9 + i * gap)}">
        ${mark(i)}<div class="fr" style="font-size:18px; line-height:23px">${esc(l)}</div></div>`).join('')}</div>
      ${s.punch ? `<div class="it in" style="font-size:19px; line-height:25px; ${anim('rise', 0.6, t + 0.9 + n * gap)}">${esc(s.punch)}</div>` : ''}`;
  },
  // Rustige gedachte: groot cursief, langzaam woord voor woord, met een hartjeslijn.
  quote: (s, t) => `${ov(s.overline, t + 0.1)}
      <div class="it" style="font-size:${s.text.length < 60 ? 34 : s.text.length < 95 ? 29 : 25}px; line-height:1.22">${words(s.text, t + 0.3, { step: 0.16, kind: 'rise' })}</div>
      <div style="line-height:0; ${anim('draw', 1, t + 0.6 + s.text.split(' ').length * 0.08, 'ease-out')}">${doodle('HeartTrail', 0.7)}</div>`,
  // Vraag in eigen woorden (campagne): op een kaart of los, met een pictogram.
  ask: (s, t) => `<div style="padding:28px 22px; border-radius:28px; display:flex; flex-direction:column; gap:14px; ${fill('surface')} box-shadow:${shadow('lifted')}; ${anim(s.drop ?? 'drop', 0.6, t + 0.05)}">
      ${s.icon ? `<span class="ring" style="width:76px; height:76px; ${fill((s.accent ?? 'ochre') + 'Soft')} ${anim('pop', 0.5, t + 0.25)}">${icon(s.icon, 48)}</span>` : ''}
      ${ov(s.overline, t + 0.2)}${big(s.text, t + 0.25, [38, 33, 28, 25], { step: 0.05 })}</div>
      ${s.note ? `<div class="in" style="font-size:15px; ${anim('rise', 0.5, t + 1.3)}">${esc(s.note)}</div>` : ''}`,
  // Gesprekje dat binnenkomt als berichten; `me` staat rechts. `typing` laat eerst drie puntjes zien.
  chat: (s, t, sc) => {
    const start = s.title ? 0.7 : 0.15;
    const gap = s.gap ?? (sc.dur - start - 0.9) / s.messages.length;
    return `${s.title ? big(s.title, t, [36, 32, 28, 25], { step: 0.05 }) : ''}${ov(s.overline, t)}
      <div style="display:flex; flex-direction:column; gap:11px">${s.messages.map((m, i) => `<div style="align-self:${m.me ? 'flex-end' : 'flex-start'}; max-width:86%; padding:12px 18px; border-radius:${m.me ? '22px 22px 6px 22px' : '22px 22px 22px 6px'}; ${fill(m.me ? 'ink' : 'surface')} color:var(--sd-color-${m.me ? 'onAccent' : 'ink'}); font-family:var(--sd-font-body); font-weight:500; font-size:${m.big ? 27 : 20}px; line-height:1.3; ${anim(m.me ? 'fromR' : 'fromL', 0.4, t + start + i * gap)}">${esc(m.text)}</div>`).join('')}</div>`;
  },
  // Verzonnen voorbeeldantwoorden door de jaren heen; het bijschrift dat het een voorbeeld is, is verplicht.
  answers: (s, t, sc) => {
    const gap = (sc.dur - 1.7) / s.cards.length;
    return `${ov(s.overline, t)}${big(s.question, t + 0.05, [30, 27, 24, 22], { step: 0.04 })}
      <div style="display:flex; flex-direction:column; gap:12px">${s.cards.map((c, i) => `<div style="padding:13px 18px; border-radius:20px; ${fill('surface')} box-shadow:${shadow('soft')}; margin-left:${i % 2 ? 22 : 0}px; margin-right:${i % 2 ? 0 : 22}px; ${anim(i % 2 ? 'fromR' : 'fromL', 0.5, t + 0.7 + i * gap)}">
        <span class="pill" style="${fill(['ochreSoft', 'skySoft', 'sageSoft', 'roseSoft'][i % 4])} padding:3px 11px; font-size:12px">${esc(c.when)}</span>
        <div class="it" style="font-size:20px; line-height:26px; margin-top:7px">${esc(c.text)}</div></div>`).join('')}</div>
      <div class="in" style="font-size:12.5px; ${anim('rise', 0.4, t + 0.5)}">Made-up example answers</div>`;
  },
  // Kalenderraster van de maandcampagne: 31 vakjes springen één voor één in beeld.
  days: (s, t) => `${big(s.text, t, [40, 34, 30, 26], { step: 0.06 })}
      <div style="display:grid; grid-template-columns:repeat(7, 1fr); gap:6px">${Array.from({ length: 31 }, (_, i) => `<span class="ring fr6" style="aspect-ratio:1; font-size:15px; ${fill(['surface', 'ochreSoft', 'roseSoft', 'skySoft', 'sageSoft'][(i * 3) % 5])} ${anim('pop', 0.35, t + 0.5 + i * 0.045)}">${i + 1}</span>`).join('')}</div>
      ${s.sub ? `<div class="it" style="font-size:21px; line-height:27px; ${anim('rise', 0.5, t + 2)}">${esc(s.sub)}</div>` : ''}`,
  // Echte schermopname van de app (content/screens/, fictief gezin) in een toestelrand; `pan` schuift het beeld omhoog (0-1).
  screen: (s, t, sc) => {
    const src = `data:image/png;base64,${readFileSync(join(SM_DIR, 'content/screens', `${s.src}.png`)).toString('base64')}`;
    const [w, h] = [204, 442];
    return `<div style="display:flex; flex-direction:column; align-items:center; gap:14px; text-align:center; margin:-24px 0 -60px 16px">
      ${big(s.text, t + 0.05, [27, 24, 22, 20], { step: 0.05 })}
      <div style="width:${w}px; height:${h * (s.crop ?? 0.84)}px; border-radius:30px; overflow:hidden; border:5px solid var(--sd-color-ink); ${fill('surface')} box-shadow:${shadow('lifted')}; ${anim('in-up', 0.6, t + 0.05)}">
        <img src="${src}" style="width:100%; display:block; ${s.pan ? `--pan:-${s.pan * 100}%; ${anim('pan', Math.max(1, sc.dur - 1.6), t + 0.9, 'ease-in-out')}` : ''}"></div>
      <div class="in" style="font-size:12px; ${anim('rise', 0.4, t + 0.5)}">Example family, made up for this demo</div></div>`;
  },
  end: (s, t, sc) => `<div style="display:flex; flex-direction:column; align-items:center; gap:20px; text-align:center">
      <div style="line-height:0; ${anim('pop', 0.7, t + 0.15)}">${logo(sc.dark ? 'full-on-dark' : 'full-on-light', { width: 232 })}</div>
      <div style="line-height:0; ${anim('draw', 0.8, t + 0.7, 'ease-out')}">${doodle('HeartTrail', 0.6)}</div>
      <div class="fr" style="font-size:24px; line-height:30px">${words(s.cta ?? 'Follow for a question a day.', t + 0.9)}</div>
      ${s.sub !== false ? `<div class="in" style="font-size:15px; ${anim('rise', 0.5, t + 1.5)}">${esc(s.sub ?? 'Save this one for dinner.')}</div>` : ''}</div>`,
};

/** Omslag en openingsbeeld van een Reel: tekst, pictogram en volle huiskleur. Vast te zetten met reel.coverLook. */
const COVER_ACCENTS = ['ochre', 'sage', 'terracotta', 'sky', 'rose'];
export function coverOf(reel) {
  const q = reel.scenes.find((s) => s.questionId);
  const withIcon = reel.scenes.find((s) => s.icon);
  const n = [...reel.id].reduce((a, c) => a + c.charCodeAt(0), 0);
  return {
    text: reel.hook ?? reel.title,
    icon: withIcon?.icon ?? (q ? CATEGORY_STYLE[question(q.questionId).category].icon : 'chat'),
    accent: COVER_ACCENTS[n % COVER_ACCENTS.length],
    ...reel.coverLook,
  };
}

function seeded(id) {
  let n = parseInt(createHash('sha1').update(id).digest('hex').slice(0, 8), 16);
  return () => ((n = (n * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
}

/** Tijdlijn: start, duur en overgang per scène. */
export function timeline(reel) {
  const rnd = seeded(reel.id);
  let t = 0;
  let lastBg = null;
  let lastIn = null;
  return reel.scenes.map((s, i) => {
    const prev = reel.scenes[i - 1];
    const continued = prev && prev.type === 'followup' && s.type === 'followup';
    let entrance = s.transition ?? (i === 0 ? 'none' : continued ? 'cut' : null);
    if (!entrance) {
      const pool = ENTRANCES.filter((e) => e !== lastIn);
      entrance = pool[Math.floor(rnd() * pool.length)];
    }
    let bgName = s.background ?? (continued ? lastBg : null);
    // Openingsbeeld op een volle kleur: valt op in de feed, waar de rest van de dia's licht is.
    const solid = i === 0 && !bgName && ['hook', 'title', 'chat'].includes(s.type) && !reel.id.startsWith('story-');
    if (solid) bgName = coverOf(reel).accent;
    if (!bgName) {
      const pool = AUTO_BGS.filter((b) => b !== lastBg);
      bgName = s.type === 'end' ? 'background' : pool[Math.floor(rnd() * pool.length)];
    }
    const item = { i, type: s.type, start: t, dur: s.duration, entrance, bg: bgName, dark: bgName === 'ink', solid, continued, corner: CORNERS[Math.floor(rnd() * CORNERS.length)] };
    if (s.type === 'screen' && item.corner === 'SunCorner') item.corner = 'Swirl'; // de zon valt over de regel onder het toestel
    if (entrance !== 'cut') lastIn = entrance;
    lastBg = bgName;
    t += s.duration - OVERLAP;
    return item;
  });
}
export const totalDuration = (reel) => reel.scenes.reduce((a, s) => a + s.duration, 0) - OVERLAP * (reel.scenes.length - 1);

/** De volledige Reel als één kaart (voor page({ format: 'story', ... })). */
export function reelPage(reel) {
  const tl = timeline(reel);
  const layers = reel.scenes.map((s, i) => {
    const sc = tl[i];
    const render = SCENES[s.type];
    if (!render) throw new Error(`Onbekende Reel-scène: ${s.type}`);
    // Inhoud start pas als de overgang half klaar is (bij een doorlopende scène meteen).
    const t0 = sc.entrance === 'none' || sc.entrance === 'cut' ? sc.start : sc.start + OVERLAP * 0.6;
    const next = tl[i + 1];
    const enter = sc.entrance === 'none' ? '' : sc.entrance === 'cut' ? anim('in-fade', 0.01, sc.start, 'linear') : anim(`in-${sc.entrance}`, OVERLAP, sc.start, 'cubic-bezier(.65,0,.35,1)');
    const hide = next ? `, out-hide 0.01s linear ${(next.start + OVERLAP).toFixed(2)}s forwards` : '';
    const cornerPos = ['right:-10px; top:-10px', 'right:24px; bottom:40px', 'left:20px; bottom:36px'][i % 3];
    const showLogo = !['end', 'table', 'screen'].includes(s.type) && !s.noLogo && !(s.type === 'answers' && s.cards.length > 2); // nooit twee logo's in één beeld
    return `<div class="sc${sc.dark ? ' dark' : ''}${sc.solid ? (sc.bg === 'plum' ? ' solid lt' : ' solid') : ''}" style="z-index:${i + 1}; ${fill(sc.bg)} ${enter.replace(/;$/, '')}${hide};">
      ${showLogo ? `<div class="lg">${logo(sc.solid ? (sc.bg === 'plum' ? 'horizontal-mono-light' : 'horizontal-mono-dark') : sc.dark ? 'horizontal-on-dark' : 'horizontal-on-light', { height: 33 })}</div>` : ''}
      ${s.type !== 'end' && s.type !== 'table' ? `<div class="rc" style="${cornerPos}; ${anim('draw', 0.9, t0 + 0.4, 'ease-out')}"><div style="${anim('spin', 2.5, t0, 'ease-in-out', 'infinite alternate')}">${doodle(sc.corner, 1.2)}</div></div>` : ''}
      <div class="body">${render(s, t0, sc)}</div></div>`;
  });
  return { style: 'padding:0', cls: 'reel', html: layers.join('\n'), timeline: tl, duration: totalDuration(reel) };
}

/** Tijdstip waarop een scène 'af' is (voor stilstaande frames, storyboard en cover). */
// Regels en gedachten bouwen zich over de hele scène op: die pas aan het eind vastleggen.
export const settledAt = (tl, i) => Math.min(tl[i].start + tl[i].dur - OVERLAP - 0.05, ['lines', 'quote', 'chat', 'answers', 'days', 'screen'].includes(tl[i].type) ? Infinity : tl[i].start + 2.6);

/**
 * Story (9:16, stilstaand) bij een post: dezelfde scènes als de Reels, met wisselende achtergrond en compositie.
 * Interactieve stickers (poll, slider, vraag) kunnen niet via de API: die staan als handmatige stap in `manual`.
 */
const STORY_LAYOUTS = ['card', 'center', 'low', 'plain'];
export function storyFor(post, index = 0) {
  const units = post.slides ?? post.scenes ?? [];
  const main = units.find((s) => s.questionId && s.type !== 'listItem') ?? units.find((s) => s.questionId);
  const isReel = !!post.scenes;
  const share = isReel ? 'Deel daarnaast de Reel zelf in je Story (vliegtuigje → "Voeg Reel toe aan je verhaal").' : 'Deel daarnaast de post zelf in je Story (vliegtuigje → "Voeg bericht toe aan je verhaal").';
  if (!main) {
    // Geen vraag (slogan, manifest, herkenbare situatie, gedachte): een rustige tekstkaart.
    const first = units[0] ?? {};
    let scene;
    if (first.type === 'manifest') scene = { type: 'lines', overline: first.overline, title: first.closing, lines: first.lines, duration: 4 };
    else if (first.type === 'slogan') scene = { type: 'table', italic: 'Same table. Same question. A little older.', scale: 1.3, duration: 4 };
    else if (first.type === 'lines' || first.type === 'moment') scene = { type: 'lines', overline: first.overline, title: first.title, lines: first.lines, icons: first.icons, duration: 4 };
    else if (first.type === 'quote') scene = { type: 'quote', overline: 'A small thought', text: first.text, duration: 4 };
    else scene = { type: 'hook', overline: isReel ? 'New Reel' : 'New post', text: post.hook ?? post.title ?? 'Something for tonight’s table.', doodle: 'SparkleCluster', duration: 4 };
    return { reel: { id: `story-${post.id}`, scenes: [scene] }, manual: { sticker: 'none', text: `Geen sticker nodig. ${share}` } };
  }
  const q = question(main.questionId);
  let scene;
  let manual = null;
  if (main.type === 'dilemma' && main.options?.length === 2) {
    scene = { type: 'dilemma', questionId: main.questionId, options: main.options, noTimer: true, duration: 4 };
    manual = { sticker: 'poll', text: `Poll-sticker onder de vraag: "${main.options[0].label}" / "${main.options[1].label}". ${share}` };
  } else if (main.type === 'statement') {
    scene = { type: 'hook', overline: 'Where do you stand?', text: q.text.en, duration: 4 };
    manual = { sticker: 'slider', text: `Poll-sticker "Agree" / "No way" onder de stelling. ${share}` };
  } else {
    const young = main.type === 'young';
    scene = { type: 'question', questionId: main.questionId, young, layout: STORY_LAYOUTS[index % STORY_LAYOUTS.length], overline: young ? 'For little ones' : 'Tonight at the table', note: 'Try it at your table tonight.', duration: 4 };
    manual = { sticker: 'question', text: `Vraagsticker "What would your table say?" (vraag geen namen of persoonlijke details). ${share}` };
  }
  return { reel: { id: `story-${post.id}`, scenes: [scene] }, manual };
}
