// Visuele preview van het Instagram-profiel (mock-up in de huisstijl, geen echte Instagram-interface).
// Volgorde komt uit content/schedule.json: nieuwste post linksboven, zoals op Instagram.
import { readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { brandCss, icon, logoPng, SM_DIR, tokens } from './brand.mjs';

export const PROFILE = {
  handle: 'sameday_app',
  name: 'SameDay',
  category: 'Family app · in development',
  bio: ['A question for your dinner table, every day.', 'Small conversations. Big memories.', tokens.slogan],
  highlights: [
    { label: 'Start here', icon: 'sameTable' },
    { label: 'Daily questions', icon: 'question' },
    { label: 'How it works', icon: 'order' },
    { label: 'Memories', icon: 'yearLoop' },
    { label: 'Download', icon: 'heart' },
  ],
};

export function profileHtml(posts) {
  const schedule = JSON.parse(readFileSync(join(SM_DIR, 'content/schedule.json'), 'utf8')).items;
  const reels = JSON.parse(readFileSync(join(SM_DIR, 'content/reels.json'), 'utf8')).reels;
  const tiles = [...schedule].reverse().map((item) => {
    const post = posts.find((p) => p.id === item.id);
    if (post) {
      return { src: `../output/posts/${post.id}/01-${post.slides[0].type}.png`, multi: post.slides.length > 1, reel: false, id: post.id, date: item.date };
    }
    // schedule.json kan ook automatische concepten vastzetten; die staan niet in reels.json en vallen hier weg.
    const reel = reels.find((r) => r.id === item.id);
    if (!reel) return null;
    const i = reel.cover ?? 0;
    return { src: `../output/reels/${reel.id}/frames/${String(i + 1).padStart(2, '0')}-${reel.scenes[i].type}.png`, multi: false, reel: true, id: reel.id, date: item.date };
  }).filter(Boolean);

  const tileHtml = tiles
    .map(
      (t) => `<figure class="tile${t.reel ? ' reel' : ''}"><img src="${t.src}" alt="${t.id}">
      ${t.multi ? '<span class="badge multi"></span>' : ''}${t.reel ? `<span class="badge play">${icon('arrowRight', 14, 'line')}</span>` : ''}
      <figcaption>${t.id} · ${t.date.slice(5)}</figcaption></figure>`,
    )
    .join('');

  return `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SameDay – Instagram profile preview</title>
<style>${brandCss()}
* { box-sizing: border-box; margin: 0; padding: 0; }
body { background: var(--sd-color-backgroundDeep); font-family: var(--sd-font-body); color: var(--sd-color-ink); display: flex; justify-content: center; }
.phone { width: 430px; background: var(--sd-color-surface); min-height: 100vh; }
.note { background: var(--sd-color-ochreSoft); color: var(--sd-color-inkSoft); font-size: 11.5px; line-height: 16px; padding: 8px 16px; text-align: center; }
.top { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 6px; }
.handle { font-weight: 600; font-size: 19px; letter-spacing: -0.2px; }
.head { display: flex; align-items: center; gap: 22px; padding: 10px 16px 4px; }
.avatar { width: 88px; height: 88px; border-radius: 50%; overflow: hidden; background: var(--sd-color-background);
  flex: none; }
.avatar img { width: 100%; height: 100%; display: block; }
.stats { display: flex; flex: 1; justify-content: space-around; text-align: center; }
.stats b { display: block; font-weight: 600; font-size: 17px; }
.stats span { font-size: 13px; color: var(--sd-color-inkSoft); }
.bio { padding: 10px 16px 0; font-size: 14px; line-height: 19px; }
.bio .name { font-weight: 600; }
.bio .cat { color: var(--sd-color-inkMuted); }
.bio .slogan { font-family: var(--sd-font-display); font-style: italic; }
.buttons { display: flex; gap: 6px; padding: 14px 16px 4px; }
.btn { flex: 1; text-align: center; font-weight: 600; font-size: 14px; padding: 8px 0; border-radius: 9px; background: var(--sd-color-surfaceMuted); box-shadow: inset 0 0 0 1px var(--sd-color-line); }
.btn.primary { background: var(--sd-color-terracotta); color: var(--sd-color-onAccent); box-shadow: none; }
.hl { display: flex; gap: 16px; padding: 14px 16px 10px; overflow: hidden; }
.hl figure { display: flex; flex-direction: column; align-items: center; gap: 6px; width: 66px; }
.hl .ring { width: 64px; height: 64px; border-radius: 50%; background: var(--sd-color-background); display: flex; align-items: center; justify-content: center; box-shadow: 0 0 0 1px var(--sd-color-lineStrong); }
.hl figcaption { font-size: 12px; white-space: nowrap; }
.tabs { display: flex; border-top: 1px solid var(--sd-color-line); margin-top: 6px; }
.tabs span { flex: 1; text-align: center; padding: 10px 0; font-size: 12px; font-weight: 600; letter-spacing: 1.2px; text-transform: uppercase; color: var(--sd-color-inkMuted); }
.tabs span.on { color: var(--sd-color-ink); box-shadow: inset 0 -1.5px 0 var(--sd-color-ink); }
.grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 2px; }
.tile { position: relative; aspect-ratio: 3 / 4; overflow: hidden; background: var(--sd-color-background); }
.tile img { width: 100%; height: 100%; object-fit: cover; display: block; }
.tile figcaption { position: absolute; left: 4px; bottom: 4px; font-size: 9.5px; padding: 1px 5px; border-radius: 6px; background: var(--sd-color-surface); color: var(--sd-color-inkMuted); opacity: 0.92; }
.badge { position: absolute; top: 6px; right: 6px; }
.badge.multi { width: 14px; height: 14px; border-radius: 3px; box-shadow: inset 0 0 0 1.5px var(--sd-color-ink), 3px -3px 0 -1px var(--sd-color-surface), 3px -3px 0 0.5px var(--sd-color-ink); }
.badge.play { width: 22px; height: 22px; border-radius: 50%; background: var(--sd-color-surface); display: flex; align-items: center; justify-content: center; }
</style></head><body><main class="phone">
<div class="note">Preview in SameDay style. Not the real Instagram interface. Nothing is published.</div>
<div class="top"><span class="handle">${PROFILE.handle}</span>${icon('more', 24, 'line')}</div>
<div class="head"><div class="avatar"><img src="${relative(join(SM_DIR, 'preview'), join(SM_DIR, 'output/profile/instagram-profile-name-light.png'))}" alt="SameDay profile picture"></div>
  <div class="stats"><div><b>${tiles.length}</b><span>posts</span></div><div><b>0</b><span>followers</span></div><div><b>0</b><span>following</span></div></div></div>
<div class="bio"><div class="name">${PROFILE.name}</div><div class="cat">${PROFILE.category}</div>
  <div>${PROFILE.bio[0]}</div><div>${PROFILE.bio[1]}</div><div class="slogan">${PROFILE.bio[2]}</div></div>
<div class="buttons"><span class="btn primary">Follow</span><span class="btn">Message</span></div>
<div class="hl">${PROFILE.highlights.map((h) => `<figure><span class="ring">${icon(h.icon, 34)}</span><figcaption>${h.label}</figcaption></figure>`).join('')}</div>
<div class="tabs"><span class="on">Posts</span><span>Reels</span><span>Tagged</span></div>
<section class="grid">${tileHtml}</section>
</main></body></html>`;
}
