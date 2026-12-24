#!/usr/bin/env node
// Rendert posts, Stories, Reel-storyboards/-previews en de profielpreview naar social-media/output/.
// Gebruik:  node social-media/generator/render.mjs [posts|stories|reels|profile|all|captions] [--only P03,R1]
// Lokaal en offline: er wordt niets gepubliceerd of verstuurd.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { brandFingerprint, missingFonts, SM_DIR } from './brand.mjs';
import { feedSlide, FORMATS, page } from './templates.mjs';
import { reelCover } from './designs.mjs';
import { coverOf, FPS, reelCss, reelPage, settledAt, storyFor } from './reelfx.mjs';
import { validateAll } from './validate.mjs';
import { captionText } from './keywords.mjs';

// Playwright via require: dan werkt ook de vooraf geïnstalleerde (globale) versie.
const { chromium } = createRequire(import.meta.url)('playwright');

const OUT = join(SM_DIR, 'output');
const what = process.argv[2] ?? 'all';
const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > -1 ? new Set(process.argv[onlyArg + 1].split(',')) : null;
// --missing: alleen items zonder uitvoer (dagelijkse run). Is de Brand Kit veranderd, dan alles opnieuw.
const prevManifest = existsSync(join(OUT, 'manifest.json')) ? JSON.parse(readFileSync(join(OUT, 'manifest.json'), 'utf8')) : null;
const missingOnly = process.argv.includes('--missing') && prevManifest?.brand === brandFingerprint();
const hasOutput = (id) => {
  const reel = id.startsWith('R') || reels.some((r) => r.id === id);
  const dir = join(OUT, /^[PR]\d+$/.test(id) ? (reel ? 'reels' : 'posts') : 'planned', id);
  return existsSync(join(dir, reel ? `${id}.mp4` : 'caption.txt'));
};
const want = (id) => (!only || only.has(id)) && (!missingOnly || !hasOutput(id));

// Vaste content (posts.json, reels.json) en automatische concepten uit de planner (planned.json).
const plannedFile = join(SM_DIR, 'content/planned.json');
const planned = existsSync(plannedFile) ? JSON.parse(readFileSync(plannedFile, 'utf8')) : { posts: [], reels: [] };
const posts = [...JSON.parse(readFileSync(join(SM_DIR, 'content/posts.json'), 'utf8')).posts, ...planned.posts];
const reels = [...JSON.parse(readFileSync(join(SM_DIR, 'content/reels.json'), 'utf8')).reels, ...planned.reels];
const isAuto = (x) => x.status === 'auto-concept';

const problems = validateAll();
if (problems.length) {
  console.error('Validatie mislukt, er wordt niets gerenderd:\n- ' + problems.join('\n- '));
  process.exit(1);
}

// 'captions': alleen caption.txt opnieuw schrijven (bijv. na een wijziging in keywords.mjs), zonder te renderen.
if (what === 'captions') {
  let n = 0;
  for (const item of [...posts, ...reels].filter((x) => want(x.id))) {
    const dir = join(OUT, isAuto(item) ? 'planned' : reels.includes(item) ? 'reels' : 'posts', item.id);
    if (!existsSync(dir)) continue;
    writeFileSync(join(dir, 'caption.txt'), captionText(item));
    n++;
  }
  console.log(`captions: ${n} bijgewerkt`);
  process.exit(0);
}

const browser = await chromium.launch();
/** Stopt de render als een huisstijl-lettertype niet geladen is: nooit meer stil een reservelettertype. */
async function fontsReady(p) {
  const missing = await p.evaluate(missingFonts);
  if (missing.length) throw new Error(`Lettertype niet geladen: ${missing.join(', ')}`);
}
const pages = {};
async function shot(format, content, file) {
  const f = FORMATS[format];
  pages[format] ??= await browser.newPage({ viewport: { width: f.width, height: f.height }, deviceScaleFactor: f.scale });
  const p = pages[format];
  await p.setContent(page({ format, ...content }), { waitUntil: 'load' });
  await fontsReady(p);
  await p.locator('.card').screenshot({ path: file });
}

const manifest = { brand: brandFingerprint(), generated: new Date().toISOString(), files: missingOnly ? [...(prevManifest.files ?? [])] : [] };

if (what === 'posts' || what === 'all') {
  for (const post of posts.filter((p) => want(p.id))) {
    const dir = join(OUT, isAuto(post) ? 'planned' : 'posts', post.id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const total = post.slides.length;
    for (const [i, slide] of post.slides.entries()) {
      const firstQ = post.slides.find((s) => s.questionId)?.questionId;
      const accent = post.accent ?? slide.v?.accent ?? post.slides[0].v?.accent ?? 'terracotta';
      const ctx = { pager: total > 1 && i > 0 ? `${i + 1} / ${total}` : null, accent, firstQ, first: i === 0 };
      const file = join(dir, `${String(i + 1).padStart(2, '0')}-${slide.type}.png`);
      await shot('feed', feedSlide(slide, ctx), file);
      manifest.files.push(file.replace(SM_DIR + '/', ''));
    }
    writeFileSync(join(dir, 'caption.txt'), captionText(post));
    writeFileSync(join(dir, 'alt.txt'), `${post.alt}\n`);
    console.log(`post ${post.id}: ${total} slide(s)`);
  }
}

if (what === 'reels' || what === 'all') {
  for (const reel of reels.filter((r) => want(r.id))) {
    const dir = join(OUT, isAuto(reel) ? 'planned' : 'reels', reel.id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(dir, 'frames'), { recursive: true });
    // Geanimeerde Reel: één pagina, animaties stilgezet en beeld voor beeld gefotografeerd.
    const rp = reelPage(reel);
    const f = FORMATS.story;
    const rpage = await browser.newPage({ viewport: { width: f.width, height: f.height }, deviceScaleFactor: f.scale });
    await rpage.setContent(page({ format: 'story', style: rp.style, html: `<style>${reelCss()}</style>${rp.html}` }), { waitUntil: 'load' });
    await fontsReady(rpage);
    await rpage.evaluate(() => document.getAnimations().forEach((a) => a.pause()));
    const seek = (t) => rpage.evaluate((ms) => document.getAnimations().forEach((a) => (a.currentTime = ms)), t * 1000);
    const card = rpage.locator('.card');
    const frames = [];
    for (const [i, scene] of reel.scenes.entries()) {
      const file = join(dir, 'frames', `${String(i + 1).padStart(2, '0')}-${scene.type}.png`);
      await seek(settledAt(rp.timeline, i));
      await card.screenshot({ path: file });
      frames.push({ file, duration: scene.duration });
    }
    // Eigen omslag voor het raster: groter en met meer kleur dan een beeld uit de video.
    await shot('story', reelCover(coverOf(reel)), join(dir, 'cover.png'));
    const seq = join(dir, '.seq');
    if (!process.argv.includes('--no-video')) {
      mkdirSync(seq, { recursive: true });
      const n = Math.ceil(rp.duration * FPS);
      for (let k = 0; k < n; k++) {
        await seek(k / FPS);
        await card.screenshot({ path: join(seq, `${String(k).padStart(5, '0')}.jpg`), type: 'jpeg', quality: 92 });
      }
    }
    await rpage.close();
    // Storyboard: alle frames naast elkaar, voor snelle beoordeling.
    const board = join(dir, 'storyboard.png');
    const sb = await browser.newPage({ viewport: { width: 200 * frames.length + 24 * (frames.length + 1), height: 420 }, deviceScaleFactor: 2 });
    const imgs = frames
      .map((f, i) => `<figure><img src="data:image/png;base64,${readFileSync(f.file).toString('base64')}"><figcaption>${i + 1} · ${f.duration}s</figcaption></figure>`)
      .join('');
    await sb.setContent(page({ format: 'sb', style: 'flex-direction:row; gap:24px; padding:24px; width:auto; height:auto',
      html: `<style>figure{display:flex;flex-direction:column;gap:8px}img{width:200px;height:356px;border-radius:14px;box-shadow:0 0 0 1px var(--sd-color-line)}figcaption{font-size:13px;color:var(--sd-color-inkMuted)}</style>${imgs}` }));
    await fontsReady(sb);
    await sb.locator('.card').screenshot({ path: board });
    await sb.close();
    // Stille previewvideo met rustige overgangen (ffmpeg xfade).
    // mp4 (H.264 + stil AAC-spoor, 1080×1920, 30 fps): zelfde bestand voor preview en publicatie.
    const mp4 = join(dir, `${reel.id}.mp4`);
    if (existsSync(seq)) {
      try {
        execFileSync('ffmpeg', ['-y', '-framerate', String(FPS), '-i', join(seq, '%05d.jpg'), '-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo',
          '-shortest', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', mp4], { stdio: 'ignore' });
        manifest.files.push(mp4.replace(SM_DIR + '/', ''));
      } catch {
        console.warn(`  (geen mp4 voor ${reel.id}: ffmpeg niet beschikbaar of mislukt)`);
      }
      rmSync(seq, { recursive: true, force: true });
    }
    writeFileSync(join(dir, 'caption.txt'), captionText(reel));
    manifest.files.push(board.replace(SM_DIR + '/', ''));
    console.log(`reel ${reel.id}: ${frames.length} scènes`);
  }
}

if (what === 'stories' || what === 'all') {
  const dir = join(OUT, 'stories');
  mkdirSync(dir, { recursive: true });
  // Ook bij Reels: elke dag een Story (na de Reels, want die maken hun map leeg).
  for (const [idx, post] of [...posts, ...reels].entries()) {
    if (!want(post.id)) continue;
    const st = storyFor(post, idx);
    if (!st) continue;
    const file = join(isAuto(post) ? join(OUT, 'planned', post.id) : dir, `${post.id}-story.png`);
    mkdirSync(join(file, '..'), { recursive: true });
    const rp = reelPage(st.reel);
    const f = FORMATS.story;
    const sp = (pages.storyfx ??= await browser.newPage({ viewport: { width: f.width, height: f.height }, deviceScaleFactor: f.scale }));
    await sp.setContent(page({ format: 'story', style: rp.style, html: `<style>${reelCss()}</style>${rp.html}` }), { waitUntil: 'load' });
    await fontsReady(sp);
    await sp.evaluate((ms) => document.getAnimations().forEach((a) => { a.pause(); a.currentTime = ms; }), 3500);
    await sp.locator('.card').screenshot({ path: file });
    // Handmatige stap: interactieve stickers kunnen niet via de API (zie strategie/AUTOMATISERING.md).
    writeFileSync(file.replace(/\.png$/, '.txt'), `${st.manual.text}\n`);
    manifest.files.push(file.replace(SM_DIR + '/', ''));
    console.log(`story ${post.id}`);
  }
}

if (what === 'profile' || what === 'all') {
  const { profileHtml } = await import('./profile.mjs');
  const html = profileHtml(posts.filter((p) => !isAuto(p)));
  writeFileSync(join(SM_DIR, 'preview/profile.html'), html);
  const p = await browser.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2 });
  await p.goto('file://' + join(SM_DIR, 'preview/profile.html'));
  await fontsReady(p);
  await p.screenshot({ path: join(SM_DIR, 'preview/profile.png'), fullPage: true });
  console.log('profielpreview: preview/profile.html + preview/profile.png');
}

await browser.close();
manifest.files = [...new Set(manifest.files)].filter((f) => existsSync(join(SM_DIR, f)));
if (what === 'all') writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
