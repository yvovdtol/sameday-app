#!/usr/bin/env node
// Rendert posts, Stories, Reel-storyboards/-previews en de profielpreview naar social-media/output/.
// Gebruik:  node social-media/generator/render.mjs [posts|stories|reels|profile|all] [--only P03,R1]
// Lokaal en offline: er wordt niets gepubliceerd of verstuurd.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { brandFingerprint, question, SM_DIR } from './brand.mjs';
import { feedSlide, FORMATS, page, reelFrame, storyCard } from './templates.mjs';
import { validateAll } from './validate.mjs';

// Playwright via require: dan werkt ook de vooraf geïnstalleerde (globale) versie.
const { chromium } = createRequire(import.meta.url)('playwright');

const OUT = join(SM_DIR, 'output');
const what = process.argv[2] ?? 'all';
const onlyArg = process.argv.indexOf('--only');
const only = onlyArg > -1 ? new Set(process.argv[onlyArg + 1].split(',')) : null;
const want = (id) => !only || only.has(id);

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

const browser = await chromium.launch();
const pages = {};
async function shot(format, content, file) {
  const f = FORMATS[format];
  pages[format] ??= await browser.newPage({ viewport: { width: f.width, height: f.height }, deviceScaleFactor: f.scale });
  const p = pages[format];
  await p.setContent(page({ format, ...content }), { waitUntil: 'load' });
  await p.evaluate(() => document.fonts.ready);
  await p.locator('.card').screenshot({ path: file });
}

const manifest = { brand: brandFingerprint(), generated: new Date().toISOString(), files: [] };

if (what === 'posts' || what === 'all') {
  for (const post of posts.filter((p) => want(p.id))) {
    const dir = join(OUT, isAuto(post) ? 'planned' : 'posts', post.id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(dir, { recursive: true });
    const total = post.slides.length;
    for (const [i, slide] of post.slides.entries()) {
      const firstQ = post.slides.find((s) => s.questionId)?.questionId;
      const accent = post.accent ?? 'terracotta';
      const ctx = { pager: total > 1 && i > 0 ? `${i + 1} / ${total}` : null, accent, firstQ };
      const file = join(dir, `${String(i + 1).padStart(2, '0')}-${slide.type}.png`);
      await shot('feed', feedSlide(slide, ctx), file);
      manifest.files.push(file.replace(SM_DIR + '/', ''));
    }
    writeFileSync(join(dir, 'caption.txt'), `${post.caption}\n\n${post.hashtags.join(' ')}\n`);
    writeFileSync(join(dir, 'alt.txt'), `${post.alt}\n`);
    console.log(`post ${post.id}: ${total} slide(s)`);
  }
}

if (what === 'stories' || what === 'all') {
  const dir = join(OUT, 'stories');
  mkdirSync(dir, { recursive: true });
  for (const post of posts.filter((p) => want(p.id))) {
    const qid = post.slides.find((s) => s.questionId)?.questionId;
    if (!qid) continue;
    const file = join(isAuto(post) ? join(OUT, 'planned', post.id) : dir, `${post.id}-story.png`);
    await shot('story', storyCard({ label: 'A question for the table', text: question(qid).text.en, invite: 'Try it at your table tonight.' }), file);
    manifest.files.push(file.replace(SM_DIR + '/', ''));
    console.log(`story ${post.id}`);
  }
}

if (what === 'reels' || what === 'all') {
  for (const reel of reels.filter((r) => want(r.id))) {
    const dir = join(OUT, isAuto(reel) ? 'planned' : 'reels', reel.id);
    rmSync(dir, { recursive: true, force: true });
    mkdirSync(join(dir, 'frames'), { recursive: true });
    const frames = [];
    for (const [i, scene] of reel.scenes.entries()) {
      const file = join(dir, 'frames', `${String(i + 1).padStart(2, '0')}-${scene.type}.png`);
      await shot('story', reelFrame(scene), file);
      frames.push({ file, duration: scene.duration });
    }
    // Storyboard: alle frames naast elkaar, voor snelle beoordeling.
    const board = join(dir, 'storyboard.png');
    const sb = await browser.newPage({ viewport: { width: 200 * frames.length + 24 * (frames.length + 1), height: 420 }, deviceScaleFactor: 2 });
    const imgs = frames
      .map((f, i) => `<figure><img src="data:image/png;base64,${readFileSync(f.file).toString('base64')}"><figcaption>${i + 1} · ${f.duration}s</figcaption></figure>`)
      .join('');
    await sb.setContent(page({ format: 'sb', style: 'flex-direction:row; gap:24px; padding:24px; width:auto; height:auto',
      html: `<style>figure{display:flex;flex-direction:column;gap:8px}img{width:200px;height:356px;border-radius:14px;box-shadow:0 0 0 1px var(--sd-color-line)}figcaption{font-size:13px;color:var(--sd-color-inkMuted)}</style>${imgs}` }));
    await sb.evaluate(() => document.fonts.ready);
    await sb.locator('.card').screenshot({ path: board });
    await sb.close();
    // Stille previewvideo met rustige overgangen (ffmpeg xfade).
    const mp4 = join(dir, `${reel.id}-preview.mp4`);
    try {
      const fade = 0.5;
      const args = ['-y'];
      frames.forEach((f) => args.push('-loop', '1', '-t', String(f.duration), '-i', f.file));
      let chain = '';
      let prev = '[0:v]';
      let offset = 0;
      for (let i = 1; i < frames.length; i++) {
        offset += frames[i - 1].duration - fade;
        const out = i === frames.length - 1 ? '[v]' : `[x${i}]`;
        chain += `${prev}[${i}:v]xfade=transition=${reel.transition ?? 'fade'}:duration=${fade}:offset=${offset.toFixed(2)}${out};`;
        prev = out;
      }
      args.push('-filter_complex', chain.replace(/;$/, ''), '-map', '[v]', '-r', '30', '-pix_fmt', 'yuv420p', '-c:v', 'libx264', '-crf', '24', '-movflags', '+faststart', mp4);
      execFileSync('ffmpeg', args, { stdio: 'ignore' });
      manifest.files.push(mp4.replace(SM_DIR + '/', ''));
    } catch {
      console.warn(`  (geen mp4 voor ${reel.id}: ffmpeg niet beschikbaar of mislukt)`);
    }
    writeFileSync(join(dir, 'caption.txt'), `${reel.caption}\n\n${reel.hashtags.join(' ')}\n`);
    manifest.files.push(board.replace(SM_DIR + '/', ''));
    console.log(`reel ${reel.id}: ${frames.length} scènes`);
  }
}

if (what === 'profile' || what === 'all') {
  const { profileHtml } = await import('./profile.mjs');
  const html = profileHtml(posts.filter((p) => !isAuto(p)));
  writeFileSync(join(SM_DIR, 'preview/profile.html'), html);
  const p = await browser.newPage({ viewport: { width: 430, height: 932 }, deviceScaleFactor: 2 });
  await p.goto('file://' + join(SM_DIR, 'preview/profile.html'));
  await p.evaluate(() => document.fonts.ready);
  await p.screenshot({ path: join(SM_DIR, 'preview/profile.png'), fullPage: true });
  console.log('profielpreview: preview/profile.html + preview/profile.png');
}

await browser.close();
if (what === 'all') writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
