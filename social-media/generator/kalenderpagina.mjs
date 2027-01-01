#!/usr/bin/env node
// Vaste kalenderpagina voor de eigenaar (telefoon eerst): beeld en status per dag, en per Reel de video, omslag,
// tekst en muziek. Maakt alleen lokale bestanden; Claude publiceert de map als artifact (altijd dezelfde link).
// Gebruik: node social-media/generator/kalenderpagina.mjs --from 2026-12-28 --to 2027-01-31 --out /tmp/kalender
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { SM_DIR, tokens } from './brand.mjs';
import { itemSource, localTime } from './manual.mjs';

const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const read = (f) => JSON.parse(readFileSync(join(SM_DIR, 'content', f), 'utf8'));
const [from, to, out] = [arg('--from'), arg('--to'), resolve(arg('--out', '/tmp/kalender'))];
if (!from || !to) throw new Error('--from en --to zijn verplicht');
const planned = read('planned.json');
const specs = new Map([...read('posts.json').posts, ...read('reels.json').reels, ...planned.posts, ...planned.reels].map((x) => [x.id, x]));
const queue = read('queue.json').items;
const campaign = existsSync(join(SM_DIR, 'content/campaign.json')) ? read('campaign.json') : { days: [], month: '' };

// Doorgeschoven Reel: `manualDate` in schedule.json is de nieuwe plaatsdag; het vakje blijft op de oude dag staan.
const moved = new Map(read('schedule.json').items.filter((x) => x.manualDate).map((x) => [x.id, x.manualDate]));

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'm'), { recursive: true });
/** Beeld verkleinen tot JPEG; geeft het pad ten opzichte van de pagina. */
const jpg = (src, name, w) => {
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', src, '-vf', `scale=${w}:-2:flags=lanczos`, '-q:v', '4', join(out, 'm', `${name}.jpg`)]);
  return `m/${name}.jpg`;
};
/** Beelden naast elkaar in één JPEG (minder bestanden om te publiceren); elk beeld wordt w×h. */
const strip = (srcs, name, w, h) => {
  const f = srcs.map((_, i) => `[${i}]scale=${w}:${h}[s${i}]`).join(';') + (srcs.length > 1 ? `;${srcs.map((_, i) => `[s${i}]`).join('')}hstack=inputs=${srcs.length}` : ';[s0]null');
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...srcs.flatMap((x) => ['-i', x]), '-filter_complex', f, '-q:v', '4', join(out, 'm', `${name}.jpg`)]);
  return `m/${name}.jpg`;
};
const state = (id) => ({ published: 'geplaatst', approved: 'goed', publishing: 'goed', pending: 'wacht', failed: 'mislukt' })[queue[id]?.status] ?? 'wacht';

// De planner houdt één post per dag bij. Staat er door een doorgeschoven Reel een tweede geplaatste post op die dag,
// dan komt die uit de wachtrij erbij; het lege vakje van de oude dag wordt zo weer gevuld.
const calendar = read('calendar.json').days.filter((d) => d.date >= from && d.date <= to);
const extra = Object.values(queue).filter((q) => q.status === 'published' && q.slot === 'feed' && q.date >= from && q.date <= to && !calendar.some((d) => d.id === q.id));
const days = [...extra, ...calendar].sort((a, b) => a.date.localeCompare(b.date) || (b.kind === 'reel') - (a.kind === 'reel')).map((d) => {
  const src = itemSource(d.id);
  if (!src) throw new Error(`${d.id}: eerst renderen`);
  const reel = d.kind === 'reel';
  const base = { date: d.date, reel, time: localTime(d.date, d.time), state: state(d.id), title: specs.get(d.id)?.hook ?? d.title, caption: src.caption };
  if (reel && base.state === 'goed' && moved.has(d.id)) base.moved = moved.get(d.id);
  if (!reel) return { ...base, img: strip(src.slides, d.id, 640, 800), n: src.slides.length };
  copyFileSync(src.video, join(out, 'm', `${d.id}.mp4`));
  return { ...base, img: jpg(join(src.dir, 'cover.png'), d.id, 1080), video: `m/${d.id}.mp4`, music: (specs.get(d.id)?.audio ?? 'Rustig instrumentaal.').split(' Kies alleen')[0] };
});
const storyDays = campaign.days.map((x) => ({ x, date: `${campaign.month}-${String(x.d).padStart(2, '0')}` })).filter((s) => s.date >= from && s.date <= to);
if (storyDays.length) strip(storyDays.map((s) => join(SM_DIR, 'output/campaign', `${s.date}.png`)), 'stories', 360, 640);
const stories = storyDays.map(({ x, date }) => ({ date, q: x.q, state: state(`S${date.slice(2).replace(/-/g, '')}`) }));
const data = JSON.stringify({ days, stories }).replace(/</g, '\\u003c');
const c = tokens.colors;
const logo = readFileSync(join(SM_DIR, '../brand/logo/svg/sameday-horizontal-mono-dark.svg'), 'utf8');

writeFileSync(join(out, 'index.html'), `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><title>Instagram-kalender SameDay</title>
<meta name="claude:search" content="Een contentkalender voor Instagram met per dag het beeld, de status en wie plaatst. Je tikt op een dag voor de video of carrousel, de tekst om te kopiëren en het muziekadvies, en bekijkt de dagelijkse Stories. Ook te vinden als weekoverzicht of redactieplanning.">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Lora:wght@600&display=swap">
<style>
:root{color-scheme:light dark;--bg:light-dark(${c.background},#211c19);--card:light-dark(${c.surface},#2f2925);--ink:light-dark(${c.ink},#f6efe4);--soft:light-dark(${c.inkSoft},#cbbfb2);--line:light-dark(${c.lineStrong},#4b423b);--top:${c.ochre};--btn:light-dark(${c.ink},#f6efe4);--btnt:light-dark(${c.surface},#2c2622)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 Inter,system-ui,sans-serif;overflow-x:clip}
h1,h2,h3{font-family:Lora,Georgia,serif;font-weight:600;line-height:1.12;margin:0;text-wrap:balance}
h1{font-size:clamp(30px,6vw,46px)}h2{font-size:26px}h3{font-size:20px}p{margin:0}
.w{max-width:1120px;margin:auto;padding-inline:16px}
header{background:var(--top);color:${c.ink};padding-block:20px 26px}header svg{height:26px;width:auto;display:block;margin-bottom:22px}
header p{margin-top:8px;max-width:56ch}
section{padding-block:30px 6px}section>p{color:var(--soft);margin-top:4px}
button{font:600 15px Inter,system-ui,sans-serif;min-height:44px;border-radius:999px;border:1.5px solid var(--btn);background:none;color:var(--ink);padding:0 18px;cursor:pointer}
button.p{background:var(--btn);color:var(--btnt)}button:focus-visible,.d:focus-visible{outline:3px solid ${c.terracotta};outline-offset:2px}
#next{display:grid;grid-template-columns:112px minmax(0,1fr);gap:16px;background:var(--card);color:var(--ink);border-radius:22px;padding:14px;margin-top:18px;align-items:center;max-width:620px}
#next img{width:100%;aspect-ratio:9/14;object-fit:cover;border-radius:14px;display:block}#next p{margin:6px 0 12px;color:var(--soft)}
.g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px 10px;margin-top:18px}
.d{all:unset;box-sizing:border-box;cursor:pointer;display:block;align-self:start;border-radius:14px}.d img{width:100%;aspect-ratio:4/5;object-fit:cover;object-position:0 50%;display:block;border-radius:14px;background:var(--line)}
.d b{display:block;margin-top:7px;font-size:14px}.d span{display:block;font-size:13px;line-height:1.35;color:var(--soft)}
.d.now img{outline:4px solid ${c.terracotta};outline-offset:2px}.d.past img{opacity:.55}
.d.r img{object-position:50% 50%}
.wd{display:none}
.st{display:flex;overflow-x:auto;gap:10px;scroll-snap-type:x mandatory;padding:18px 0 14px}.st figure{margin:0;flex:0 0 150px;scroll-snap-align:start}.st .i{width:100%;aspect-ratio:9/16;object-fit:cover;border-radius:14px;display:block;background:var(--line)}.st figcaption{font-size:13px;margin-top:6px;color:var(--soft)}
dialog{border:0;padding:0;background:var(--card);color:var(--ink);width:min(560px,100vw);max-width:none;max-height:100dvh;border-radius:22px;overflow:auto}dialog::backdrop{background:rgba(20,16,14,.6)}
.dh{position:sticky;top:0;background:var(--card);display:flex;justify-content:space-between;align-items:center;gap:10px;padding:12px 16px;z-index:2}.db{padding:4px 16px 26px}
.db video{display:block;width:min(100%,300px);margin:auto;border-radius:16px;background:#000;aspect-ratio:9/16}
.sl{display:flex;overflow-x:auto;scroll-snap-type:x mandatory;gap:8px}.sl .i{flex:0 0 78%;border-radius:14px;scroll-snap-align:center;aspect-ratio:4/5;object-fit:cover}
.db .r{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0}.db h3{margin-top:20px}.cap{white-space:pre-wrap;background:var(--bg);border-radius:14px;padding:14px;margin-top:8px;overflow-wrap:anywhere}
[hidden]{display:none!important}
#msg{min-height:1.5em;color:var(--soft);font-size:14px}
footer{padding:26px 0 40px;color:var(--soft);font-size:14px}
@media(min-width:760px){.g{grid-template-columns:repeat(7,minmax(0,1fr));gap:22px 12px}.wd{display:block;font-weight:600;font-size:14px;margin-bottom:-12px}dialog{max-height:92dvh}}
@media(max-width:600px){dialog{margin:0;height:100dvh;border-radius:0}}
</style></head><body>
<header><div class="w">${logo}<h1>Instagram-kalender</h1><p id="sum"></p><div id="next"></div></div></header>
<main class="w"><section><h2>De kalender</h2><p>Tik op een dag voor het beeld, de tekst en de muziek.</p><div class="g" id="cal"></div></section>
<section id="stories"><h2>31 Days of Connection</h2><p>Elke dag een vraag in je Story. Dit gaat vanzelf rond 16:30.</p><div class="st" id="st" tabindex="0"></div></section>
<footer>Goedkeuren doe je met de keuzekaart in de chat. Claude werkt deze pagina elke donderdag bij, en ook als er iets verandert. Bijgewerkt op ${new Intl.DateTimeFormat('nl-NL', { dateStyle: 'long', timeZone: 'Europe/Amsterdam' }).format(new Date())}.</footer></main>
<dialog id="dlg" aria-labelledby="dt"><div class="dh"><b id="dt"></b><button id="x">Sluiten</button></div><div class="db" id="db"></div></dialog>
<script type="application/json" id="data">${data}</script>
<script>{
const {days,stories}=JSON.parse(document.getElementById('data').textContent),$=i=>document.getElementById(i);
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const n=new Date(),p=x=>String(x).padStart(2,'0'),today=n.getFullYear()+'-'+p(n.getMonth()+1)+'-'+p(n.getDate());
const dt=(s,o)=>new Intl.DateTimeFormat('nl-NL',o).format(new Date(s+'T12:00:00'));
const long=s=>dt(s,{weekday:'long',day:'numeric',month:'long'}),short=s=>dt(s,{weekday:'short',day:'numeric',month:'short'}).replace(/\\./g,'');
const st=d=>d.state==='geplaatst'?'Geplaatst':d.state==='wacht'?'Wacht op akkoord':d.state==='mislukt'?'Niet gelukt':'Goedgekeurd';
const pic=(src,i,n,alt)=>'<div class="i" role="img" aria-label="'+esc(alt)+'" style="background-image:url('+src+');background-size:'+n*100+'% 100%;background-position:'+(n>1?i/(n-1)*100:0)+'% 0"></div>';
const day=d=>d.moved||d.date;
const who=d=>d.moved?'schuift naar '+short(d.moved):d.reel?'jij plaatst':'gaat vanzelf';
const open=d=>{$('dt').textContent=long(d.date);$('db').innerHTML=(d.video?'<video src="'+d.video+'" poster="'+d.img+'" controls playsinline preload="none"></video>':'<div class="sl" tabindex="0">'+Array.from({length:d.n},(_,i)=>pic(d.img,i,d.n,'Dia '+(i+1)+' van '+d.n)).join('')+'</div>')
+'<h3>'+esc(d.title)+'</h3><p style="margin-top:6px">'+(d.reel?'Reel, '+d.time:'Carrousel, rond 16:30')+'. '+st(d)+(d.state==='geplaatst'?'':', '+who(d))+'.</p>'
+(d.reel?'<div class="r" id="dl" hidden><button class="p" data-f="'+d.video+'">Video bewaren</button><button data-f="'+d.img+'">Omslag bewaren</button></div><h3>Muziek</h3><p style="margin-top:6px">'+esc(d.music)+' Zet het geluid zacht. Kies geen nummer uit Instagram als je de Reel wilt promoten.</p>':'')
+'<h3>Tekst</h3><div class="cap" id="cap">'+esc(d.caption)+'</div><div class="r"><button class="p" id="cp">Tekst kopiëren</button></div><p id="msg" role="status"></p>';
$('cp').onclick=async()=>{try{await navigator.clipboard.writeText(d.caption);$('msg').textContent='Tekst gekopieerd.'}catch{getSelection().selectAllChildren($('cap'));$('msg').textContent='Kopiëren lukte niet vanzelf. De tekst is geselecteerd.'}};
if(d.reel)saver().then(dl=>{const r=$('dl');if(!dl||!r)return;r.hidden=false;r.querySelectorAll('button').forEach(b=>b.onclick=async()=>{const m=$('msg');m.textContent='Bestand ophalen…';try{const f=await fetch(b.dataset.f);if(!f.ok)throw 0;await dl.save({filename:'sameday-'+d.date+(b.dataset.f.endsWith('mp4')?'.mp4':'-omslag.jpg'),data:await f.blob()});m.textContent='Bewaard.'}catch{m.textContent='Bewaren lukte niet. Het bestand staat ook in het weekpakket in de chat.'}})});
$('dlg').showModal();$('dlg').scrollTop=0};
let use;const saver=()=>use??=(window.claude?.use?window.claude.use('downloads'):Promise.resolve(null)).catch(()=>null);
const close=()=>{$('db').querySelector('video')?.pause();$('dlg').close()};
$('x').onclick=close;$('dlg').onclick=e=>{if(e.target===$('dlg'))close()};
const wd=['ma','di','wo','do','vr','za','zo'];
$('cal').innerHTML=wd.map(w=>'<div class="wd">'+w+'</div>').join('')+days.map((d,i)=>'<button class="d'+(d.reel?' r':'')+(d.date===today?' now':d.date<today?' past':'')+'" data-i="'+i+'"><img src="'+d.img+'" loading="lazy" alt=""><b>'+(d.date===today?'Vandaag':short(d.date))+'</b><span>'+(d.reel?'Reel':'Carrousel')+(d.state==='geplaatst'?'':', '+who(d))+'</span><span>'+st(d)+'</span></button>').join('');
$('cal').onclick=e=>{const b=e.target.closest('[data-i]');if(b)open(days[b.dataset.i])};
const wait=days.filter(d=>d.state==='wacht').length,nx=days.find(d=>d.reel&&d.state!=='geplaatst'&&day(d)>=today);
$('sum').textContent=long(days[0].date)+' t/m '+long(days.at(-1).date)+'. '+(wait?wait+(wait===1?' post wacht':' posts wachten')+' op je akkoord.':'Alles is goedgekeurd.');
if(nx){$('next').innerHTML='<img src="'+nx.img+'" alt=""><div><h2>Volgende Reel voor jou</h2><p>'+long(day(nx))+' om '+nx.time+'</p><button class="p" id="go">Open Reel</button></div>';$('go').onclick=()=>open(nx)}else $('next').remove();
if(stories.length)$('st').innerHTML=stories.map((s,i)=>'<figure>'+pic('m/stories.jpg',i,stories.length,s.q)+'<figcaption>'+short(s.date)+'<br>'+st(s)+'</figcaption></figure>').join('');else $('stories').remove();
}</script></body></html>
`);
console.log(`${out}: ${days.length} dagen, ${stories.length} Stories`);
