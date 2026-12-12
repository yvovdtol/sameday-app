#!/usr/bin/env node
// Interactieve previewpagina van alle SameDay-content: profiel, posts (alle slides), Stories, Reels,
// captions en de contentkalender van 30 dagen.
//   node social-media/generator/preview.mjs           → preview/index.html (verwijst naar output/, klein, in git)
//   node social-media/generator/preview.mjs --embed   → preview/sameday-preview.html (alles ingebakken, één bestand)
// Alleen lezen en lokaal schrijven: er wordt niets gepubliceerd.
import { execFileSync } from 'node:child_process';
import { captionBody } from './keywords.mjs';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { icon, library, logo, logoPng, ROOT, SM_DIR, tokens } from './brand.mjs';
import { PROFILE } from './profile.mjs';
import { totalDuration } from './reelfx.mjs';

const EMBED = process.argv.includes('--embed');
const OUT = join(SM_DIR, 'output');
const PREVIEW = join(SM_DIR, 'preview');
const CACHE = join(SM_DIR, '.cache/preview');
const read = (f) => JSON.parse(readFileSync(join(SM_DIR, 'content', f), 'utf8'));
// GitHub-repository voor de goedkeuringsissues (uit de git-remote; alleen owner/naam).
const REPO = (() => {
  try {
    return execFileSync('git', ['remote', 'get-url', 'origin'], { cwd: SM_DIR, encoding: 'utf8' }).match(/github\.com[/:]([^/]+\/[^/.\s]+)/)[1];
  } catch {
    return 'yvovdtol/sameday-app';
  }
})();

// ---- Media ------------------------------------------------------------------

/** Ingebakken: JPEG (kleiner, en het formaat dat Instagram vraagt). Gelinkt: relatief pad naar output/. */
function media(file, { width } = {}) {
  if (!existsSync(file)) throw new Error(`Ontbreekt: ${relative(SM_DIR, file)}. Draai eerst render.mjs all.`);
  if (!EMBED) return relative(PREVIEW, file);
  if (file.endsWith('.mp4')) return `data:video/mp4;base64,${readFileSync(file).toString('base64')}`;
  mkdirSync(CACHE, { recursive: true });
  const jpg = join(CACHE, relative(OUT, file).replace(/[\\/]/g, '__').replace(/\.png$/, `${width ? '-' + width : ''}.jpg`));
  if (!existsSync(jpg)) {
    const args = ['-y', '-loglevel', 'error', '-i', file];
    if (width) args.push('-vf', `scale=${width}:-2`);
    args.push('-q:v', '3', jpg);
    execFileSync('ffmpeg', args);
  }
  return `data:image/jpeg;base64,${readFileSync(jpg).toString('base64')}`;
}

const pngs = (dir) => readdirSync(dir).filter((f) => f.endsWith('.png')).sort().map((f) => join(dir, f));

function fontCss() {
  return Object.values(tokens.fonts)
    .map((f) => {
      const file = join(ROOT, f.file);
      const src = EMBED ? `data:font/ttf;base64,${readFileSync(file).toString('base64')}` : relative(PREVIEW, file);
      return `@font-face{font-family:'${f.family}';font-weight:${f.weight};font-style:${f.style};src:url('${src}') format('truetype');}`;
    })
    .join('\n');
}

function rootVars() {
  const css = readFileSync(join(ROOT, 'brand/tokens.css'), 'utf8');
  return css.match(/:root\s*\{[\s\S]*?\}/)[0];
}

// ---- Data -------------------------------------------------------------------

function collect() {
  const posts = read('posts.json').posts;
  const reels = read('reels.json').reels;
  const planned = existsSync(join(SM_DIR, 'content/planned.json')) ? read('planned.json') : { posts: [], reels: [] };
  const calendar = read('calendar.json').days;
  const when = new Map(calendar.map((d) => [d.id, d.date]));
  const qText = (id) => library.questions.find((q) => q.id === id)?.text.en;

  const postItem = (p, auto) => {
    const dir = join(OUT, auto ? 'planned' : 'posts', p.id);
    const story = auto ? join(dir, `${p.id}-story.png`) : join(OUT, 'stories', `${p.id}-story.png`);
    return {
      id: p.id, type: 'post', auto, format: p.format, pillar: p.pillar, status: p.status, date: when.get(p.id),
      slides: pngs(dir).map((f) => media(f, auto ? { width: 540 } : {})),
      story: existsSync(story) ? media(story, auto ? { width: 540 } : {}) : null,
      storyQuestion: qText(p.slides.find((s) => s.questionId)?.questionId),
      caption: captionBody(p), hashtags: p.hashtags, alt: p.alt,
    };
  };
  const reelItem = (r, auto) => {
    const dir = join(OUT, auto ? 'planned' : 'reels', r.id);
    const frames = pngs(join(dir, 'frames'));
    const story = [join(OUT, 'stories', `${r.id}-story.png`), join(dir, `${r.id}-story.png`)].find(existsSync);
    return {
      story: story ? media(story, { width: 540 }) : null,
      storyQuestion: qText(r.scenes.find((s) => s.questionId)?.questionId) ?? r.hook,
      id: r.id, type: 'reel', auto, title: r.title, pillar: r.pillar, status: r.status, date: when.get(r.id),
      hook: r.hook, idea: r.idea ?? null, audio: r.audio ?? null,
      cover: media(frames[r.cover ?? 0], { width: 540 }),
      video: media(join(dir, `${r.id}.mp4`)),
      scenes: r.scenes.map((s, i) => ({ thumb: media(frames[i], { width: 270 }), duration: s.duration, type: s.type })),
      duration: totalDuration(r),
      caption: captionBody(r), hashtags: r.hashtags,
    };
  };

  const queue = existsSync(join(SM_DIR, 'content/queue.json')) ? read('queue.json').items : {};
  const status = (id) => queue[id]?.status ?? 'pending';
  const fix = (x) => Object.assign(x, { status: status(x.id), date: queue[x.id]?.date ?? x.date, errors: queue[x.id]?.errors ?? [], publish: queue[x.id]?.publish ?? null });
  return {
    repo: REPO,
    queue: Object.values(queue).map(({ log, ...rest }) => ({ ...rest, last: log?.at(-1) ?? null })),
    control: existsSync(join(SM_DIR, 'content/control.json')) ? read('control.json') : { stopped: false },
    insights: existsSync(join(SM_DIR, 'content/insights.json')) ? read('insights.json') : null,
    fix,
    posts: posts.map((p) => postItem(p, false)),
    reels: reels.map((r) => reelItem(r, false)),
    planned: [...planned.posts.map((p) => postItem(p, true)), ...planned.reels.map((r) => reelItem(r, true))],
    calendar,
    profile: { ...PROFILE, avatar: EMBED ? media(join(SM_DIR, 'output/profile/instagram-profile-name-light.png'), { width: 320 }) : relative(PREVIEW, join(SM_DIR, 'output/profile/instagram-profile-name-light.png')) },
  };
}

// ---- Pagina -----------------------------------------------------------------

function html(data) {
  const icons = Object.fromEntries(['arrowRight', 'arrowLeft', 'close', 'calendar', 'share', 'more', 'chevronLeft', 'chevronRight'].map((n) => [n, icon(n, 22, 'line')]));
  const hl = PROFILE.highlights.map((h) => ({ ...h, svg: icon(h.icon, 34) }));
  return `<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SameDay – contentpreview</title>
<style>${fontCss()}
${rootVars()}
*{box-sizing:border-box;margin:0;padding:0}
body{background:var(--sd-color-background);color:var(--sd-color-ink);font-family:var(--sd-font-body);font-size:15px;line-height:1.5}
a{color:var(--sd-color-terracotta)}
button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}
header.top{position:sticky;top:0;z-index:20;background:var(--sd-color-background);border-bottom:1px solid var(--sd-color-line)}
.bar{max-width:1180px;margin:0 auto;display:flex;align-items:center;gap:18px;padding:12px 20px;flex-wrap:wrap}
.bar .lockup svg{display:block}
nav{display:flex;gap:4px;flex-wrap:wrap}
nav a{text-decoration:none;color:var(--sd-color-inkSoft);font-weight:500;font-size:14px;padding:7px 12px;border-radius:999px}
nav a.on,nav a:hover{background:var(--sd-color-surface);color:var(--sd-color-ink);box-shadow:inset 0 0 0 1px var(--sd-color-line)}
.badge-np{margin-left:auto;font-size:12px;font-weight:600;letter-spacing:.6px;text-transform:uppercase;color:var(--sd-color-inkSoft);background:var(--sd-color-ochreSoft);padding:6px 12px;border-radius:999px}
main{max-width:1180px;margin:0 auto;padding:28px 20px 80px}
section{padding:26px 0 40px;scroll-margin-top:80px}
h2{font-family:var(--sd-font-display);font-weight:500;font-size:34px;line-height:1.15;letter-spacing:-.4px;margin-bottom:6px}
.lead{color:var(--sd-color-inkSoft);max-width:760px;margin-bottom:22px}
.over{font-weight:600;font-size:11.5px;letter-spacing:1.4px;text-transform:uppercase;color:var(--sd-color-terracotta)}
.muted{color:var(--sd-color-inkMuted)}
.card{background:var(--sd-color-surface);border-radius:22px;box-shadow:0 8px 18px rgba(91,70,50,.08)}
.chip{display:inline-block;font-size:12px;font-weight:500;padding:3px 10px;border-radius:999px;background:var(--sd-color-surfaceMuted);box-shadow:inset 0 0 0 1px var(--sd-color-line);color:var(--sd-color-inkSoft);margin:0 4px 4px 0}
.chip.auto{background:var(--sd-color-skySoft);box-shadow:none}
.chip.concept{background:var(--sd-color-ochreSoft);box-shadow:none}
.chip.isreel{background:var(--sd-color-plumSoft);box-shadow:none}

/* Profiel */
.profile-wrap{display:grid;grid-template-columns:430px 1fr;gap:36px;align-items:start}
.phone{width:430px;background:var(--sd-color-surface);border-radius:36px;overflow:hidden;box-shadow:0 12px 24px rgba(91,70,50,.14),0 0 0 10px var(--sd-color-ink)}
.ph-top{display:flex;justify-content:space-between;align-items:center;padding:18px 16px 6px}
.ph-top b{font-size:19px}
.ph-head{display:flex;align-items:center;gap:22px;padding:8px 16px 4px}
.ph-head img{width:88px;height:88px;border-radius:50%;display:block}
.stats{display:flex;flex:1;justify-content:space-around;text-align:center}
.stats b{display:block;font-size:17px}.stats span{font-size:13px;color:var(--sd-color-inkSoft)}
.ph-bio{padding:10px 16px 0;font-size:14px;line-height:19px}
.ph-bio .slogan{font-family:var(--sd-font-display);font-style:italic}
.ph-btns{display:flex;gap:6px;padding:14px 16px 4px}
.ph-btns span{flex:1;text-align:center;font-weight:600;font-size:14px;padding:8px 0;border-radius:9px;background:var(--sd-color-surfaceMuted);box-shadow:inset 0 0 0 1px var(--sd-color-line)}
.ph-btns span.p{background:var(--sd-color-terracotta);color:var(--sd-color-onAccent);box-shadow:none}
.ph-hl{display:flex;gap:14px;padding:14px 16px 10px}
.ph-hl button{display:flex;flex-direction:column;align-items:center;gap:6px;width:66px;font-size:12px}
.ph-hl .ring{width:64px;height:64px;border-radius:50%;background:var(--sd-color-background);display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 1px var(--sd-color-lineStrong)}
.ph-tabs{display:flex;border-top:1px solid var(--sd-color-line)}
.ph-tabs button{flex:1;padding:10px 0;font-size:12px;font-weight:600;letter-spacing:1.2px;text-transform:uppercase;color:var(--sd-color-inkMuted)}
.ph-tabs button.on{color:var(--sd-color-ink);box-shadow:inset 0 -1.5px 0 var(--sd-color-ink)}
.grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
.grid.reels{grid-template-columns:repeat(3,1fr)}
.tile{position:relative;aspect-ratio:3/4;overflow:hidden;background:var(--sd-color-background);display:block;width:100%}
.grid.reels .tile{aspect-ratio:9/16}
.tile img{width:100%;height:100%;object-fit:cover;display:block}
.tile .mark{position:absolute;top:6px;right:6px;background:var(--sd-color-surface);border-radius:999px;font-size:10px;font-weight:600;padding:2px 7px}
.side h3{font-family:var(--sd-font-display);font-weight:500;font-size:22px;margin:4px 0 8px}
.side p{color:var(--sd-color-inkSoft);margin-bottom:12px}
.side ul{margin:0 0 14px 18px;color:var(--sd-color-inkSoft)}

/* Posts */
.posts{display:grid;grid-template-columns:repeat(auto-fill,minmax(520px,1fr));gap:28px}
.post{padding:18px;display:flex;flex-direction:column;gap:14px}
.post-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap}
.post-head b{font-family:var(--sd-font-display);font-weight:500;font-size:22px}
.car{position:relative;border-radius:14px;overflow:hidden;background:var(--sd-color-background);aspect-ratio:4/5}
.car.r916{aspect-ratio:9/16}
.track{display:flex;height:100%;transition:transform .35s ease}
.track img{width:100%;height:100%;flex:none;display:block;object-fit:cover}
.nav{position:absolute;top:50%;transform:translateY(-50%);width:38px;height:38px;border-radius:50%;background:var(--sd-color-surface);display:flex;align-items:center;justify-content:center;box-shadow:0 8px 18px rgba(91,70,50,.14)}
.nav.prev{left:10px}.nav.next{right:10px}.nav[hidden]{display:none}
.dots{display:flex;justify-content:center;gap:6px;padding-top:10px}
.dots i{width:7px;height:7px;border-radius:50%;background:var(--sd-color-lineStrong)}
.dots i.on{background:var(--sd-color-terracotta)}
.count{position:absolute;top:10px;right:10px;background:var(--sd-color-surface);border-radius:999px;font-size:12px;font-weight:600;padding:3px 10px}
.cap{white-space:pre-wrap;font-size:14.5px}
.tags{color:var(--sd-color-sky);font-weight:500;font-size:14px}
details{font-size:13.5px;color:var(--sd-color-inkSoft)}
summary{cursor:pointer;font-weight:500}
.copy{align-self:flex-start;font-size:13px;font-weight:600;padding:7px 14px;border-radius:999px;box-shadow:inset 0 0 0 1px var(--sd-color-ink)}
.copy.done{background:var(--sd-color-sageSoft);box-shadow:none}
.full{font-size:13px}

/* Stories */
.stories{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:18px}
.story{display:flex;flex-direction:column;gap:8px;text-align:left}
.story img{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:16px;display:block;box-shadow:0 8px 18px rgba(91,70,50,.08)}
.story span{font-size:13px;color:var(--sd-color-inkSoft)}
.viewer{position:fixed;inset:0;z-index:50;background:rgba(44,38,34,.82);display:none;align-items:center;justify-content:center}
.viewer.open{display:flex}
.sv{position:relative;height:min(92vh,860px);aspect-ratio:9/16;border-radius:18px;overflow:hidden;background:var(--sd-color-background)}
.sv img{width:100%;height:100%;object-fit:cover;display:block}
.bars{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:4px;z-index:2}
.bars i{flex:1;height:3px;border-radius:3px;background:rgba(255,251,245,.55);overflow:hidden}
.bars i b{display:block;height:100%;width:0;background:var(--sd-color-ink)}
.sv .tap{position:absolute;top:0;bottom:0;width:40%;z-index:1}.sv .tap.l{left:0}.sv .tap.r{right:0}
.x{position:fixed;top:16px;right:18px;width:44px;height:44px;border-radius:50%;background:var(--sd-color-surface);display:flex;align-items:center;justify-content:center;z-index:60}

/* Reels */
.reels-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(340px,1fr));gap:28px}
.reel{padding:18px;display:flex;flex-direction:column;gap:12px}
.reel video{width:100%;aspect-ratio:9/16;border-radius:14px;background:var(--sd-color-background);display:block}
.scenes{display:flex;gap:6px;overflow-x:auto;padding-bottom:4px}
.scenes figure{flex:none;width:62px;font-size:10.5px;color:var(--sd-color-inkMuted);text-align:center}
.scenes img{width:62px;aspect-ratio:9/16;object-fit:cover;border-radius:6px;display:block;box-shadow:inset 0 0 0 1px var(--sd-color-line);cursor:pointer}

/* Kalender */
.legend{display:flex;gap:14px;flex-wrap:wrap;margin-bottom:16px;font-size:13px;color:var(--sd-color-inkSoft)}
.cal{display:grid;grid-template-columns:repeat(7,1fr);gap:10px}
.dow{font-size:12px;font-weight:600;letter-spacing:1px;text-transform:uppercase;color:var(--sd-color-inkMuted);padding:0 4px}
.day{min-height:180px;padding:8px;display:flex;flex-direction:column;gap:6px;text-align:left;border-radius:16px;background:var(--sd-color-surface);box-shadow:0 8px 18px rgba(91,70,50,.08)}
.day.empty{background:transparent;box-shadow:none}
.day .d{font-size:12px;font-weight:600;color:var(--sd-color-inkSoft);display:flex;justify-content:space-between}
.day img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:8px;display:block}
.day .t{font-size:11.5px;line-height:1.35;color:var(--sd-color-ink);display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
.day.auto{box-shadow:0 0 0 1.5px var(--sd-color-sky)}
table.list{width:100%;border-collapse:collapse;font-size:14px;margin-top:26px}
table.list th,table.list td{text-align:left;padding:8px 10px;border-bottom:1px solid var(--sd-color-line);vertical-align:top}
table.list th{font-size:12px;letter-spacing:1px;text-transform:uppercase;color:var(--sd-color-inkMuted)}

/* Modal */
.modal{position:fixed;inset:0;z-index:50;background:rgba(44,38,34,.6);display:none;align-items:flex-start;justify-content:center;overflow:auto;padding:40px 16px}
.modal.open{display:flex}
.modal .card{width:min(560px,100%);padding:18px;display:flex;flex-direction:column;gap:12px}
.stats{display:flex;gap:10px;flex-wrap:wrap;margin:14px 0}
.stats .st{background:var(--sd-color-surface);border-radius:14px;padding:10px 16px;min-width:110px;box-shadow:inset 0 0 0 1px var(--sd-color-line)}
.stats .st b{display:block;font-family:var(--sd-font-display);font-size:26px;font-weight:500}
.stats .st span{font-size:12.5px;color:var(--sd-color-inkMuted)}
.actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center;position:sticky;top:62px;z-index:5;background:var(--sd-color-background);padding:10px 0}
.btn{border-radius:999px;padding:8px 16px;font-weight:600;font-size:14px;background:var(--sd-color-surface);box-shadow:inset 0 0 0 1px var(--sd-color-lineStrong)}
.btn.primary{background:var(--sd-color-ink);color:var(--sd-color-onAccent);box-shadow:none}
.btn.danger{color:var(--sd-color-danger)}
.btn:disabled{opacity:.45;cursor:default}
.sep{width:1px;height:24px;background:var(--sd-color-line)}
.sel{font-size:13px;color:var(--sd-color-inkSoft);display:flex;gap:6px;align-items:center}
.sel input{font:inherit;padding:4px 8px;border-radius:8px;border:1px solid var(--sd-color-line);background:var(--sd-color-surface)}
.filters{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
.filters button{border-radius:999px;padding:4px 12px;font-size:13px;box-shadow:inset 0 0 0 1px var(--sd-color-line)}
.filters button.on{background:var(--sd-color-ink);color:var(--sd-color-onAccent)}
table.admin td:first-child{width:28px}
table.admin img{width:44px;height:55px;object-fit:cover;border-radius:6px;display:block}
.s-pending{background:var(--sd-color-ochreSoft)}.s-approved{background:var(--sd-color-sageSoft)}.s-published{background:var(--sd-color-skySoft)}
.s-rejected,.s-failed{background:var(--sd-color-roseSoft)}.s-replaced,.s-expired{background:var(--sd-color-surfaceMuted)}.s-publishing{background:var(--sd-color-plumSoft)}
.err{background:var(--sd-color-roseSoft);border-radius:12px;padding:12px 16px;margin-top:12px;font-size:14px}
footer{max-width:1180px;margin:0 auto;padding:30px 20px 60px;color:var(--sd-color-inkMuted);font-size:13px;border-top:1px solid var(--sd-color-line)}
@media (max-width:980px){.profile-wrap{grid-template-columns:1fr}.phone{width:100%;max-width:430px}.posts{grid-template-columns:1fr}.cal{grid-template-columns:repeat(2,1fr)}.dow,.day.empty{display:none}}
@media (prefers-reduced-motion:reduce){.track{transition:none}}
</style></head><body>
<header class="top"><div class="bar">
  <span class="lockup">${logo('horizontal-on-light', { height: 34 })}</span>
  <nav id="nav"><a href="#beheer">Beheer</a><a href="#profiel">Profiel</a><a href="#posts">Posts</a><a href="#stories">Stories</a><a href="#reels">Reels</a><a href="#kalender">Kalender</a></nav>
  <span class="badge-np" id="pubBadge">Preview · niets gepubliceerd</span>
</div></header>
<main>
<section id="beheer">
  <div class="over">Beheer</div><h2>Beoordelen en goedkeuren</h2>
  <p class="lead">Vink items aan en kies een actie. Je browser opent een vooraf ingevuld GitHub-issue; na <b>Submit new issue</b> verwerkt de workflow je besluit (alleen issues van de eigenaar tellen). Afgewezen of opnieuw te maken items vervangt de planner bij de volgende run. Goedgekeurde items worden pas gepubliceerd als publiceren aan staat (<code>PUBLISHING_ENABLED</code>) en de noodstop uit staat.</p>
  <div class="stats" id="adminStats"></div>
  <div class="actions" id="adminActions">
    <button class="btn primary" data-act="approve">Goedkeuren</button>
    <button class="btn" data-act="reject">Afwijzen…</button>
    <button class="btn" data-act="regenerate">Opnieuw maken</button>
    <span class="sep"></span>
    <label class="sel">Alle open items t/m <input type="date" id="untilDate"></label><button class="btn" data-act="until">Goedkeuren t/m datum</button>
    <span class="sep"></span>
    <button class="btn danger" data-act="stop">Noodstop</button><button class="btn" data-act="resume">Noodstop opheffen</button>
  </div>
  <div class="filters" id="adminFilters"></div>
  <table class="list admin" id="adminList"></table>
  <div id="adminErrors"></div>
  <h3 style="margin-top:28px">Statistieken</h3>
  <div id="adminInsights"></div>
</section>
<section id="profiel">
  <div class="over">Instagram-profiel</div><h2>Zo ziet het profiel eruit</h2>
  <p class="lead">Een nagebouwde profielweergave in de SameDay-huisstijl (geen echte Instagram-interface). Tik op een tegel om de post te openen, of op een hoogtepunt voor de Stories. Nieuwste post linksboven, volgens de voorgestelde planning.</p>
  <div class="profile-wrap">
    <div class="phone" id="phone"></div>
    <div class="side card" style="padding:24px">
      <div class="over">Profielgegevens</div>
      <h3>@${PROFILE.handle}</h3>
      <p>Het account bestaat: instagram.com/sameday_app. De profielfoto is het officiële logo met naam (<code>sameday-name-on-light</code>) op crème: <code>output/profile/instagram-profile-name-light.png</code>.</p>
      <div class="over" style="margin-top:8px">Bio</div>
      <ul>${PROFILE.bio.map((l) => `<li>${l}</li>`).join('')}</ul>
      <p>Geen link in de bio zolang de app niet in de stores staat.</p>
      <div class="over">Rasterregel</div>
      <p>Feedposts zijn 4:5 (1080×1350). Het profielraster toont het midden in 3:4; alle belangrijke inhoud valt daarbinnen.</p>
      <div class="over">Status</div>
      <p>Beoordelen doe je bovenaan in <a href="#beheer">Beheer</a>. <span class="chip auto">auto</span> = automatisch voorgesteld door de planner.</p>
    </div>
  </div>
</section>
<section id="posts"><div class="over">Uitgewerkte feedposts</div><h2>Alle posts, op volledige grootte</h2>
  <p class="lead">Blader door carrousels met de pijlen, de stippen of de pijltjestoetsen. Onder elke post staan caption, hashtags en alt-tekst. "Open op 100%" toont de echte resolutie (1080×1350).</p>
  <div class="posts" id="postsList"></div></section>
<section id="stories"><div class="over">Stories</div><h2>Stories (9:16)</h2>
  <p class="lead">De vraag van de feedpost als Story, in wisselende composities. Stickers (poll, vraag) kunnen niet via de API; die voeg je zo nodig zelf toe. Klik om ze af te spelen zoals op Instagram: tik links of rechts om te bladeren, Esc om te sluiten.</p>
  <div class="stories" id="storiesList"></div></section>
<section id="reels"><div class="over">Reels</div><h2>Reels, afspeelbaar</h2>
  <p class="lead">De echte geanimeerde video's (1080×1920, 30 fps) zoals ze gepubliceerd worden, zonder muziek. Muziek alleen met aantoonbare rechten, of handmatig in de Instagram-app. Klik op een scène om daarheen te springen.</p>
  <div class="reels-list" id="reelsList"></div></section>
<section id="kalender"><div class="over">Contentkalender</div><h2>De komende 35 dagen</h2>
  <p class="lead">Vanaf morgen, elke dag om 15:00 UTC (16:00 Amsterdam, 10:00 New York). Eerst de uitgewerkte posts en Reels, daarna de automatische voorstellen van de planner (mix 40/20/20/15/5, Reels op dinsdag en vrijdag, feestdagen en seizoenen). Klik op een dag voor de details en om te beoordelen.</p>
  <div class="legend"><span><span class="chip s-pending">wacht op besluit</span></span><span><span class="chip s-approved">goedgekeurd</span></span><span><span class="chip s-published">gepubliceerd</span></span><span><span class="chip isreel">Reel</span></span><span><span class="chip">+ Story</span> met Story</span></div>
  <div class="cal" id="cal"></div>
  <table class="list" id="calList"></table></section>
</main>
<footer>SameDay contentpreview · gegenereerd door <code>social-media/generator/preview.mjs</code> uit de actuele Brand Kit en vragenbibliotheek. Niets op deze pagina is gepubliceerd of ingepland.</footer>
<div class="viewer" id="viewer"><button class="x" data-close>${icons.close}</button><div class="sv"><div class="bars" id="bars"></div><img id="svImg" alt=""><button class="tap l" id="svPrev" aria-label="Vorige"></button><button class="tap r" id="svNext" aria-label="Volgende"></button></div></div>
<div class="modal" id="modal"><button class="x" data-close>${icons.close}</button><div class="card" id="modalBody"></div></div>
<script>
const DATA = ${JSON.stringify(data)};
const HL = ${JSON.stringify(hl)};
const IC = ${JSON.stringify(icons)};
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PILLAR = { conversation: 'Gespreksvraag', humor: 'Gezinshumor', emotional: 'Betekenisvol', interactive: 'Interactief', app: 'App' };
const STATUS = { pending: 'wacht op besluit', approved: 'goedgekeurd', publishing: 'bezig met publiceren', published: 'gepubliceerd', failed: 'mislukt', rejected: 'afgewezen', regenerate: 'wordt opnieuw gemaakt', replaced: 'vervangen', expired: 'verlopen' };
const all = [...DATA.posts, ...DATA.reels, ...DATA.planned];
const byId = Object.fromEntries(all.map((x) => [x.id, x]));
const fmtDate = (d) => d ? new Date(d + 'T12:00:00Z').toLocaleDateString('nl-NL', { weekday: 'short', day: 'numeric', month: 'short' }) : '';

function carousel(slides, ratio = '') {
  const el = document.createElement('div');
  el.innerHTML = '<div class="car ' + ratio + '" tabindex="0"><div class="track">' + slides.map((s, i) => '<img loading="lazy" src="' + s + '" alt="Slide ' + (i + 1) + '">').join('') + '</div>' +
    (slides.length > 1 ? '<span class="count">1/' + slides.length + '</span><button class="nav prev" hidden aria-label="Vorige">' + IC.chevronLeft + '</button><button class="nav next" aria-label="Volgende">' + IC.chevronRight + '</button>' : '') +
    '</div>' + (slides.length > 1 ? '<div class="dots">' + slides.map((_, i) => '<i' + (i ? '' : ' class="on"') + '></i>').join('') + '</div>' : '');
  if (slides.length > 1) {
    let i = 0, x0 = null;
    const car = $('.car', el), go = (n) => {
      i = Math.max(0, Math.min(slides.length - 1, n));
      $('.track', el).style.transform = 'translateX(' + (-100 * i) + '%)';
      $('.count', el).textContent = (i + 1) + '/' + slides.length;
      el.querySelectorAll('.dots i').forEach((d, k) => d.classList.toggle('on', k === i));
      $('.prev', el).hidden = i === 0; $('.next', el).hidden = i === slides.length - 1;
    };
    $('.prev', el).onclick = () => go(i - 1); $('.next', el).onclick = () => go(i + 1);
    el.querySelectorAll('.dots i').forEach((d, k) => (d.onclick = () => go(k)));
    car.onkeydown = (e) => { if (e.key === 'ArrowRight') go(i + 1); if (e.key === 'ArrowLeft') go(i - 1); };
    car.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
    car.addEventListener('touchend', (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1)); x0 = null; });
  }
  return el;
}

function meta(x) {
  return '<span class="chip">' + esc(PILLAR[x.pillar] || x.pillar) + '</span>' + (x.type === 'reel' ? '<span class="chip isreel">Reel</span>' : '<span class="chip">' + (x.slides.length > 1 ? 'Carrousel · ' + x.slides.length + ' slides' : 'Afbeelding') + '</span>') +
    '<span class="chip s-' + x.status + '">' + esc(STATUS[x.status] || x.status) + '</span>' + (x.auto ? '<span class="chip auto">auto</span>' : '') + (x.date ? '<span class="chip">' + fmtDate(x.date) + '</span>' : '') +
    (x.publish?.permalink ? '<a class="chip" href="' + esc(x.publish.permalink) + '" target="_blank" rel="noopener">bekijk op Instagram</a>' : '');
}

function captionBlock(x) {
  const full = x.caption + '\\n\\n' + x.hashtags.join(' ');
  const el = document.createElement('div');
  el.style.cssText = 'display:flex;flex-direction:column;gap:10px';
  el.innerHTML = '<div class="cap">' + esc(x.caption) + '</div><div class="tags">' + x.hashtags.map(esc).join(' ') + '</div>' +
    '<div class="muted" style="font-size:12px">' + x.caption.length + ' tekens · ' + x.hashtags.length + ' hashtags</div>' +
    (x.alt ? '<details><summary>Alt-tekst</summary><p style="margin-top:6px">' + esc(x.alt) + '</p></details>' : '') +
    '<button class="copy">Caption kopiëren</button>';
  const b = $('.copy', el);
  b.onclick = () => navigator.clipboard?.writeText(full).then(() => { b.textContent = 'Gekopieerd'; b.classList.add('done'); setTimeout(() => { b.textContent = 'Caption kopiëren'; b.classList.remove('done'); }, 1600); });
  return el;
}

function postCard(x, inModal) {
  const el = document.createElement('article');
  el.className = inModal ? '' : 'post card';
  el.id = inModal ? '' : 'post-' + x.id;
  el.style.cssText = inModal ? 'display:flex;flex-direction:column;gap:12px' : '';
  el.innerHTML = '<div class="post-head"><b>' + x.id + '</b>' + meta(x) + '</div>';
  el.append(carousel(x.slides));
  if (!x.auto) { const a = document.createElement('a'); a.className = 'full'; a.textContent = 'Open huidige slide op 100%'; a.href = '#'; a.onclick = (e) => { e.preventDefault(); const i = [...el.querySelectorAll('.dots i')].findIndex((d) => d.classList.contains('on')); window.open(x.slides[Math.max(0, i)], '_blank'); }; el.append(a); }
  el.append(captionBlock(x));
  return el;
}

function reelCard(x, inModal) {
  const el = document.createElement('article');
  el.className = inModal ? '' : 'reel card';
  el.style.cssText = inModal ? 'display:flex;flex-direction:column;gap:12px' : '';
  el.innerHTML = '<div class="post-head"><b>' + x.id + ' · ' + esc(x.title) + '</b></div><div>' + meta(x) + '<span class="chip">± ' + Math.round(x.duration) + ' s</span></div>' +
    '<video controls muted loop playsinline preload="metadata" poster="' + x.cover + '" src="' + x.video + '"></video>' +
    '<div class="scenes">' + x.scenes.map((s, i) => '<figure><img src="' + s.thumb + '" data-i="' + i + '" alt="Scène ' + (i + 1) + '">' + (i + 1) + ' · ' + s.duration + 's</figure>').join('') + '</div>' +
    '<div><span class="over">Haak</span> ' + esc(x.hook) + '</div>' + (x.idea || x.audio ? '<details><summary>Idee en audio</summary>' + (x.idea ? '<p style="margin-top:6px">' + esc(x.idea) + '</p>' : '') + (x.audio ? '<p style="margin-top:6px"><b>Audio:</b> ' + esc(x.audio) + '</p>' : '') + '</details>' : '');
  const v = $('video', el);
  let starts = [], t = 0; x.scenes.forEach((s) => { starts.push(t); t += s.duration - 0.5; });
  el.querySelectorAll('.scenes img').forEach((img) => (img.onclick = () => { v.currentTime = starts[+img.dataset.i] + 0.3; v.play(); }));
  el.append(captionBlock(x));
  return el;
}

// Profiel
function phone() {
  const P = DATA.profile;
  const feed = DATA.calendar.filter((d) => d.source === 'fixed').slice().reverse().map((d) => byId[d.id]);
  const tile = (x) => '<button class="tile" data-open="' + x.id + '"><img loading="lazy" src="' + (x.type === 'reel' ? x.cover : x.slides[0]) + '" alt="' + x.id + '">' + (x.type === 'reel' ? '<span class="mark">Reel</span>' : x.slides.length > 1 ? '<span class="mark">1/' + x.slides.length + '</span>' : '') + '</button>';
  $('#phone').innerHTML = '<div class="ph-top"><b>' + P.handle + '</b>' + IC.more + '</div>' +
    '<div class="ph-head"><img src="' + P.avatar + '" alt="Profielfoto SameDay"><div class="stats"><div><b>' + feed.length + '</b><span>posts</span></div><div><b>0</b><span>followers</span></div><div><b>0</b><span>following</span></div></div></div>' +
    '<div class="ph-bio"><b>' + P.name + '</b><div class="muted">' + P.category + '</div><div>' + esc(P.bio[0]) + '</div><div>' + esc(P.bio[1]) + '</div><div class="slogan">' + esc(P.bio[2]) + '</div></div>' +
    '<div class="ph-btns"><span class="p">Follow</span><span>Message</span></div>' +
    '<div class="ph-hl">' + HL.map((h) => '<button data-stories><span class="ring">' + h.svg + '</span>' + esc(h.label) + '</button>').join('') + '</div>' +
    '<div class="ph-tabs"><button class="on" data-tab="grid">Posts</button><button data-tab="reels">Reels</button></div>' +
    '<div class="grid" id="phGrid">' + feed.map(tile).join('') + '</div>' +
    '<div class="grid reels" id="phReels" hidden>' + DATA.reels.slice().reverse().map(tile).join('') + '</div>';
  $('#phone').querySelectorAll('[data-tab]').forEach((b) => (b.onclick = () => {
    $('#phone').querySelectorAll('[data-tab]').forEach((o) => o.classList.toggle('on', o === b));
    $('#phGrid').hidden = b.dataset.tab !== 'grid'; $('#phReels').hidden = b.dataset.tab !== 'reels';
  }));
  $('#phone').querySelectorAll('[data-stories]').forEach((b) => (b.onclick = () => openStories(0)));
}

// Stories
// Eén Story per kalenderdag (groeifase): de Story van de post zelf, of een los beeld dat die dag als Story dient.
const STORIES = DATA.calendar.filter((d) => d.date >= new Date().toISOString().slice(0, 10)).map((d) => byId[d.storyId || d.id]).filter((x) => x && x.story);
const nlTime = (date, t) => (t ? new Date(date + 'T' + t.replace('Z', '') + ':00Z').toLocaleTimeString('nl-NL', { timeZone: 'Europe/Amsterdam', hour: '2-digit', minute: '2-digit' }) : '');
let si = 0, timer = null, raf = null;
function openStories(i) { $('#viewer').classList.add('open'); showStory(i); }
function showStory(i) {
  if (i < 0) i = 0;
  if (i >= STORIES.length) return closeAll();
  si = i;
  $('#svImg').src = STORIES[i].story; $('#svImg').alt = STORIES[i].storyQuestion || '';
  $('#bars').innerHTML = STORIES.map((_, k) => '<i><b style="width:' + (k < i ? 100 : 0) + '%"></b></i>').join('');
  clearTimeout(timer); cancelAnimationFrame(raf);
  const bar = $('#bars').children[i].firstChild, t0 = performance.now(), D = 5000;
  const step = (t) => { bar.style.width = Math.min(100, ((t - t0) / D) * 100) + '%'; if (t - t0 < D) raf = requestAnimationFrame(step); };
  raf = requestAnimationFrame(step);
  timer = setTimeout(() => showStory(si + 1), D);
}
$('#svPrev').onclick = () => showStory(si - 1);
$('#svNext').onclick = () => showStory(si + 1);

// Modal
function openItem(id) {
  const x = byId[id]; if (!x) return;
  const body = $('#modalBody'); body.innerHTML = '';
  body.append(x.type === 'reel' ? reelCard(x, true) : postCard(x, true));
  const acts = document.createElement('div'); acts.className = 'actions'; acts.style.position = 'static';
  acts.innerHTML = '<button class="btn primary" data-one="approve">Goedkeuren</button><button class="btn" data-one="reject">Afwijzen…</button><button class="btn" data-one="regenerate">Opnieuw maken</button>';
  acts.querySelectorAll('[data-one]').forEach((b) => (b.onclick = () => act(b.dataset.one, [id])));
  body.prepend(acts);
  if (x.story) { const s = document.createElement('details'); s.innerHTML = '<summary>Story van deze dag</summary><img src="' + x.story + '" style="width:220px;border-radius:12px;margin-top:8px" alt="">'; body.append(s); }
  $('#modal').classList.add('open');
}
function closeAll() {
  clearTimeout(timer); cancelAnimationFrame(raf);
  document.querySelectorAll('.viewer,.modal').forEach((m) => m.classList.remove('open'));
  $('#modal').querySelectorAll('video').forEach((v) => v.pause());
}
document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = closeAll));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeAll();
  if ($('#viewer').classList.contains('open')) { if (e.key === 'ArrowRight') showStory(si + 1); if (e.key === 'ArrowLeft') showStory(si - 1); }
});
$('#modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeAll(); });
document.addEventListener('click', (e) => { const t = e.target.closest('[data-open]'); if (t) openItem(t.dataset.open); });

// Kalender
function calendar() {
  const days = DATA.calendar;
  const first = new Date(days[0].date + 'T12:00:00Z');
  const lead = (first.getUTCDay() + 6) % 7; // maandag eerst
  let h = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((d) => '<div class="dow">' + d + '</div>').join('');
  h += '<div class="day empty"></div>'.repeat(lead);
  for (const d of days) {
    const x = byId[d.id];
    const img = x.type === 'reel' ? x.cover : x.slides[0];
    h += '<button class="day' + (d.source === 'auto' ? ' auto' : '') + '" data-open="' + d.id + '"><span class="d"><span>' + fmtDate(d.date) + '</span><span>' + d.id + '</span></span><img loading="lazy" src="' + img + '" alt=""><span class="t">' + esc(d.title) + '</span><span>' + (d.kind === 'reel' ? '<span class="chip isreel">Reel</span>' : '') + '<span class="chip s-' + x.status + '">' + esc(STATUS[x.status] || x.status) + '</span>' + '<span class="chip">' + nlTime(d.date, d.time) + '</span>' + (d.story ? '<span class="chip">+ Story' + (d.storyId && d.storyId !== d.id ? ' ' + d.storyId : '') + '</span>' : '') + '</span></button>';
  }
  $('#cal').innerHTML = h;
  $('#calList').innerHTML = '<tr><th>Datum</th><th>Item</th><th>Soort</th><th>Pijler</th><th>Onderwerp</th><th>Status</th></tr>' +
    days.map((d) => '<tr><td>' + d.date + '</td><td><a href="#" data-open="' + d.id + '">' + d.id + '</a></td><td>' + (d.kind === 'reel' ? 'Reel' : d.kind === 'carousel' ? 'Carrousel' : 'Afbeelding') + ' ' + nlTime(d.date, d.time) + (d.story ? ' + Story' + (d.storyId && d.storyId !== d.id ? ' (' + d.storyId + ')' : '') : '') + '</td><td>' + esc(PILLAR[d.pillar] || d.pillar) + '</td><td>' + esc(d.title) + '</td><td>' + esc(STATUS[byId[d.id].status] || '') + '</td></tr>').join('');
}

// Beheer
const sel = new Set();
let filter = 'open';
function issueUrl(cmds, title) {
  return 'https://github.com/' + DATA.repo + '/issues/new?title=' + encodeURIComponent('Social review: ' + title) + '&body=' + encodeURIComponent(cmds + '\\n\\n<!-- Verwerkt door .github/workflows/social-review.yml. Alleen issues van de eigenaar tellen. -->');
}
function act(kind, ids) {
  let cmds = '';
  if (kind === 'approve') cmds = '/approve ' + ids.join(' ');
  if (kind === 'regenerate') cmds = '/regenerate ' + ids.join(' ');
  if (kind === 'reject') { const why = prompt('Reden van afwijzen (optioneel, helpt de generator):', ''); if (why === null) return; cmds = ids.map((i) => '/reject ' + i + (why ? ' ' + why : '')).join('\\n'); }
  if (kind === 'until') { const d = $('#untilDate').value; if (!d) return alert('Kies eerst een datum.'); cmds = '/approve until ' + d; }
  if (kind === 'stop') cmds = '/stop';
  if (kind === 'resume') cmds = '/resume';
  if (!cmds) return;
  const title = kind === 'until' ? 'alles t/m ' + $('#untilDate').value : kind === 'stop' || kind === 'resume' ? kind : kind + ' ' + ids.length + ' item(s)';
  window.open(issueUrl(cmds, title), '_blank', 'noopener');
}
function admin() {
  const q = DATA.queue;
  const count = (s) => q.filter((i) => i.status === s).length;
  const today = new Date().toISOString().slice(0, 10);
  const days = new Set(q.filter((i) => ['approved', 'publishing'].includes(i.status)).map((i) => i.date));
  let approvedAhead = 0;
  for (const d = new Date(today + 'T00:00:00Z'); days.has(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 1)) approvedAhead++;
  $('#adminStats').innerHTML = [['pending', 'wachten op besluit'], ['approved', 'goedgekeurd'], ['published', 'gepubliceerd'], ['rejected', 'afgewezen'], ['failed', 'mislukt']]
    .map(([s, l]) => '<div class="st"><b>' + count(s) + '</b><span>' + l + '</span></div>').join('') +
    '<div class="st"' + (approvedAhead < 14 ? ' style="box-shadow:inset 0 0 0 2px var(--sd-color-terracotta)"' : '') + '><b>' + approvedAhead + '</b><span>dagen goedgekeurde voorraad' + (approvedAhead < 14 ? ' (minimum 14)' : '') + '</span></div>' +
    '<div class="st"><b>' + (DATA.control.stopped ? 'AAN' : 'uit') + '</b><span>noodstop</span></div>';
  const F = { open: (i) => i.status === 'pending', approved: (i) => i.status === 'approved', published: (i) => i.status === 'published', problems: (i) => ['failed', 'rejected'].includes(i.status), all: () => true };
  const L = { open: 'Open', approved: 'Goedgekeurd', published: 'Gepubliceerd', problems: 'Afgewezen / mislukt', all: 'Alles' };
  $('#adminFilters').innerHTML = Object.keys(F).map((k) => '<button data-f="' + k + '" class="' + (k === filter ? 'on' : '') + '">' + L[k] + '</button>').join('');
  $('#adminFilters').querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { filter = b.dataset.f; admin(); }));
  const rows = q.filter(F[filter]).sort((a, b) => a.date.localeCompare(b.date));
  $('#adminList').innerHTML = '<tr><th><input type="checkbox" id="selAll"></th><th></th><th>Datum</th><th>Item</th><th>Soort</th><th>Pijler</th><th>Onderwerp</th><th>Status</th></tr>' +
    rows.map((i) => { const x = byId[i.id] || {}; const img = x.type === 'reel' ? x.cover : x.slides?.[0];
      return '<tr><td><input type="checkbox" data-sel="' + i.id + '"' + (sel.has(i.id) ? ' checked' : '') + '></td><td>' + (img ? '<img loading="lazy" src="' + img + '" alt="">' : '') + '</td><td>' + i.date + ' ' + esc(i.time || '') + '</td><td><a href="#" data-open="' + i.id + '">' + i.id + '</a></td><td>' + (i.kind === 'reel' ? 'Reel' : i.kind === 'carousel' ? 'Carrousel' : 'Afbeelding') + (i.story ? ' + Story' : '') + '</td><td>' + esc(PILLAR[x.pillar] || x.pillar || '') + '</td><td>' + esc(x.title || (x.caption || '').split('\\n')[0]) + '</td><td><span class="chip s-' + i.status + '">' + esc(STATUS[i.status] || i.status) + '</span>' + (i.last?.note && i.status === 'rejected' ? '<br><small>' + esc(i.last.note) + '</small>' : '') + '</td></tr>'; }).join('');
  $('#adminList').querySelectorAll('[data-sel]').forEach((c) => (c.onchange = () => { c.checked ? sel.add(c.dataset.sel) : sel.delete(c.dataset.sel); upd(); }));
  $('#selAll').onchange = (e) => { rows.forEach((i) => (e.target.checked ? sel.add(i.id) : sel.delete(i.id))); admin(); };
  const errs = q.filter((i) => i.status === 'failed' || (i.errors || []).length);
  $('#adminErrors').innerHTML = errs.length ? errs.map((i) => '<div class="err"><b>' + i.id + ' (' + i.date + ')</b>: ' + esc((i.errors || []).map((e) => e.at + ' ' + e.message).join(' · ') || 'mislukt') + '</div>').join('') : '';
  const ins = DATA.insights;
  $('#adminInsights').innerHTML = ins ? '<div class="stats">' + Object.entries(ins.account || {}).map(([k, v]) => '<div class="st"><b>' + esc(v) + '</b><span>' + esc(k) + '</span></div>').join('') + '</div><p class="lead">Bijgewerkt: ' + esc(ins.updated) + '. Volledig weekrapport: <code>social-media/rapporten/</code>.</p>'
    : '<p class="lead">Nog geen statistieken: die verschijnen hier zodra de Instagram-koppeling actief is en de workflow <code>social-insights</code> heeft gedraaid.</p>';
  upd();
}
function upd() { document.querySelectorAll('[data-act=approve],[data-act=reject],[data-act=regenerate]').forEach((b) => (b.disabled = !sel.size)); $('[data-act=approve]').textContent = 'Goedkeuren' + (sel.size ? ' (' + sel.size + ')' : ''); }
document.querySelectorAll('[data-act]').forEach((b) => (b.onclick = () => act(b.dataset.act, [...sel])));
if (DATA.control.stopped) $('#pubBadge').textContent = 'Noodstop actief';
admin();

// Opbouw
phone();
const pl = $('#postsList'); DATA.posts.forEach((p) => pl.append(postCard(p)));
$('#storiesList').innerHTML = STORIES.map((p, i) => '<button class="story" data-story="' + i + '"><img loading="lazy" src="' + p.story + '" alt=""><span>' + p.id + ' · ' + esc(p.storyQuestion) + '</span></button>').join('');
document.querySelectorAll('[data-story]').forEach((b) => (b.onclick = () => openStories(+b.dataset.story)));
const rl = $('#reelsList'); DATA.reels.forEach((r) => rl.append(reelCard(r)));
calendar();
document.addEventListener('click', (e) => { if (e.target.closest('a[data-open]')) e.preventDefault(); });
const links = [...document.querySelectorAll('#nav a')];
const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) links.forEach((a) => a.classList.toggle('on', a.hash === '#' + en.target.id)); }), { rootMargin: '-40% 0px -55% 0px' });
document.querySelectorAll('main section').forEach((s) => io.observe(s));
</script></body></html>`;
}

const data = collect();
for (const x of [...data.posts, ...data.reels, ...data.planned]) data.fix(x);
delete data.fix;
const file = join(PREVIEW, EMBED ? 'sameday-preview.html' : 'index.html');
writeFileSync(file, html(data));
console.log(`${relative(SM_DIR, file)}: ${data.posts.length} posts, ${data.posts.filter((p) => p.story).length} stories, ${data.reels.length} reels, ${data.calendar.length} kalenderdagen, ${(readFileSync(file).length / 1048576).toFixed(1)} MB`);
