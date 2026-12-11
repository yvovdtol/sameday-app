import { circle, cloud, heart, line, poly, rect } from '../draw';
import type { GlyphSet } from '../types';
import { interfaceGlyphs } from './interface';

const dot = (x: number, y: number, r = 0.95) => circle(x, y, r, 0);

/** A rounded capsule from (x1, y1) to (x2, y2): one link of a chain. */
function capsule(x1: number, y1: number, x2: number, y2: number, r: number): string {
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const nx = (-(y2 - y1) / len) * r;
  const ny = ((x2 - x1) / len) * r;
  const f = (v: number) => Number(v.toFixed(2));
  return (
    `M${f(x1 + nx)} ${f(y1 + ny)}L${f(x2 + nx)} ${f(y2 + ny)}` +
    `A${r} ${r} 0 0 0 ${f(x2 - nx)} ${f(y2 - ny)}L${f(x1 - nx)} ${f(y1 - ny)}` +
    `A${r} ${r} 0 0 0 ${f(x1 + nx)} ${f(y1 + ny)}Z`
  );
}

const slash = line(4.5, 4.5, 19.5, 19.5, 0.2);

/** Family days, memories and the quiet practical things around them. */
export const momentGlyphs = {
  suitcase: {
    tone: 'terracotta',
    s: [rect(3.5, 8, 17, 11.5, 2.2), 'M9 8V6.2Q9 5 10.2 5H13.8Q15 5 15 6.2V8', line(8, 8.4, 8, 19.2, 0.1), line(16, 8.4, 16, 19.2, 0.1)],
    f: [rect(3.5, 8, 17, 11.5, 2.2)],
  },
  rings: {
    tone: 'ochre',
    s: [circle(9.3, 14.4, 5), circle(14.7, 14.4, 5), poly([[7.9, 7.4], [9.3, 5.6], [10.7, 7.4], [9.3, 9.2]], true, 0.15)],
    f: [poly([[7.9, 7.4], [9.3, 5.6], [10.7, 7.4], [9.3, 9.2]], true, 0)],
  },
  partyHat: {
    tone: 'plum',
    s: [line(6, 19.4, 12, 4.8, 0.3), line(12, 4.8, 18, 19.4, -0.3), 'M6 19.4Q12 21.4 18 19.4', circle(12, 3.4, 1.4)],
    f: ['M6 19.4L12 4.8L18 19.4Q12 21.4 6 19.4Z'],
    d: [dot(10.4, 15.6, 0.8), dot(13.4, 11.2, 0.8), dot(14.2, 17, 0.8)],
  },
  calendarHeart: {
    tone: 'rose',
    s: [rect(4, 5.5, 16, 14.5, 2.5), line(4, 9.6, 20, 9.6), line(8.5, 3.6, 8.5, 7, 0.1), line(15.5, 3.6, 15.5, 7, 0.1), heart(12, 14.6, 0.5)],
    f: [heart(12, 14.6, 0.5)],
  },
  cloudCheck: {
    tone: 'sky',
    s: [cloud(12, 18, 0.95), poly([[9.2, 13.4], [11.2, 15.2], [14.8, 11.2]])],
    f: [cloud(12, 18, 0.95)],
  },
  download: {
    tone: 'sage',
    s: [line(12, 4, 12, 14.4, 0.1), poly([[8, 10.8], [12, 14.8], [16, 10.8]]), 'M4.5 15V17.8Q4.5 19.5 6.2 19.5H17.8Q19.5 19.5 19.5 17.8V15'],
    f: [rect(4.5, 15, 15, 4.5, 1.6)],
  },
  bellOff: {
    tone: 'ochre',
    s: [...interfaceGlyphs.bell.s, slash],
    f: interfaceGlyphs.bell.f,
  },
  eyeOff: {
    tone: 'sky',
    s: [...interfaceGlyphs.eye.s, slash],
    f: interfaceGlyphs.eye.f,
  },
  filter: {
    tone: 'sky',
    s: [poly([[4, 5.5], [20, 5.5], [14, 12.6], [14, 18.4], [10, 20], [10, 12.6]], true, 0.2)],
    f: [poly([[4, 5.5], [20, 5.5], [14, 12.6], [14, 18.4], [10, 20], [10, 12.6]], true, 0)],
  },
  link: {
    tone: 'sky',
    s: [capsule(6.4, 17.6, 10.4, 13.6, 2.9), capsule(13.6, 10.4, 17.6, 6.4, 2.9), line(9.6, 14.4, 14.4, 9.6, 0.1)],
    f: [capsule(13.6, 10.4, 17.6, 6.4, 2.9)],
  },
  userAway: {
    tone: 'rose',
    s: [circle(10.5, 8.5, 3.5), 'M3.5 19.5Q4 13.5 10.5 13.5Q13 13.5 14.6 14.4', circle(18, 17.6, 3.3), line(16.6, 17.6, 19.4, 17.6, 0.1)],
    f: [circle(10.5, 8.5, 3.5)],
  },
  door: {
    tone: 'terracotta',
    s: [rect(6, 3.5, 11, 17, 1.8), line(3.5, 20.5, 20.5, 20.5)],
    f: [rect(6, 3.5, 11, 17, 1.8)],
    d: [dot(14.4, 12.4, 1)],
  },
  photoAlbum: {
    tone: 'plum',
    s: [rect(5, 3.5, 14, 17, 2), line(8, 3.8, 8, 20.2, 0.1), heart(13.4, 11.6, 0.42)],
    f: [heart(13.4, 11.6, 0.42)],
  },
  sunrise: {
    tone: 'ochre',
    s: ['M7 16.5A5 5 0 0 1 17 16.5', line(3, 16.5, 21, 16.5), line(12, 5, 12, 8.4, 0.1), line(5.6, 9.4, 7.6, 11.2), line(18.4, 9.4, 16.4, 11.2), poly([[9.6, 20], [12, 18.6], [14.4, 20]], false, 0.1)],
    f: ['M7 16.5A5 5 0 0 1 17 16.5Z'],
  },
} satisfies GlyphSet;
