import { arc, CHEEKS, circle, cloud, FACE, line, poly } from '../draw';
import type { GlyphSet } from '../types';

const dot = (x: number, y: number, r = 0.95) => circle(x, y, r, 0);
const EYES = [dot(9, 10.3), dot(15, 10.3)];

/** Weather (used for "how was your day?") and a family of faces. */
export const moodGlyphs = {
  // ── Weather ───────────────────────────────────────────────────────────
  moon: {
    tone: 'plum',
    s: ['M13.4 4.4A7.4 7.4 0 1 0 19.8 15A5.8 5.8 0 1 1 13.4 4.4Z'],
    f: ['M13.4 4.4A7.4 7.4 0 1 0 19.8 15A5.8 5.8 0 1 1 13.4 4.4Z'],
    d: [dot(18.5, 5.5, 0.8), dot(20.5, 9, 0.6)],
  },
  cloud: { tone: 'sky', s: [cloud(12, 17.5)], f: [cloud(12, 17.5)] },
  rain: {
    tone: 'sky',
    s: [cloud(12, 14), line(8, 16.8, 7, 19.6), line(12, 16.8, 11, 19.6), line(16, 16.8, 15, 19.6)],
    f: [cloud(12, 14)],
  },
  storm: {
    tone: 'ochre',
    s: [cloud(12, 14), poly([[12.8, 15.2], [10.6, 18.2], [13.2, 18.2], [11.2, 21.4]])],
    f: [cloud(12, 14)],
  },
  snow: {
    tone: 'sky',
    s: [cloud(12, 14)],
    f: [cloud(12, 14)],
    d: [dot(8, 17.5, 0.9), dot(12, 18.5, 0.9), dot(16, 17.5, 0.9), dot(10, 20.6, 0.9), dot(14, 20.6, 0.9)],
  },
  sunCloud: {
    tone: 'ochre',
    s: [arc(9, 9, 3.6, 150, 330), line(9, 2.8, 9, 4.2), line(3.2, 9, 4.6, 9), line(4.8, 4.8, 5.8, 5.8), line(13.2, 4.8, 12.2, 5.8), cloud(13.5, 19, 0.85)],
    f: [circle(9, 9, 3.6)],
  },
  wind: {
    tone: 'sky',
    s: [
      'M3.5 9H14Q16.5 9 16.5 6.8Q16.5 4.8 14.5 4.8Q13 4.8 12.6 6',
      'M3.5 13H18Q20.5 13 20.5 15.2Q20.5 17.4 18.3 17.4Q16.7 17.4 16.3 16',
      line(3.5, 17, 10, 17),
    ],
  },
  rainbow: {
    tone: 'terracotta',
    s: [arc(12, 17.5, 8.5, 180, 360), arc(12, 17.5, 5.6, 180, 360), arc(12, 17.5, 2.8, 180, 360), line(2.5, 17.5, 6.5, 17.5), line(17.5, 17.5, 21.5, 17.5)],
    f: ['M3.5 17.5A8.5 8.5 0 0 1 20.5 17.5H17.6A5.6 5.6 0 0 0 6.4 17.5Z'],
  },
  umbrella: {
    tone: 'terracotta',
    s: [
      'M3.5 12Q4 5 12 5Q20 5 20.5 12Q18 10.5 16.2 12Q14 10.5 12 12Q10 10.5 7.8 12Q6 10.5 3.5 12Z',
      'M12 12V18.5Q12 20.5 10 20.5Q8.5 20.5 8.3 19',
      line(12, 3.4, 12, 5),
    ],
    f: ['M3.5 12Q4 5 12 5Q20 5 20.5 12Q18 10.5 16.2 12Q14 10.5 12 12Q10 10.5 7.8 12Q6 10.5 3.5 12Z'],
  },
  snowflake: {
    tone: 'sky',
    s: [
      line(12, 3.5, 12, 20.5),
      line(4.6, 7.7, 19.4, 16.3),
      line(4.6, 16.3, 19.4, 7.7),
      poly([[10, 4.8], [12, 6.6], [14, 4.8]]),
      poly([[10, 19.2], [12, 17.4], [14, 19.2]]),
    ],
  },

  // ── Faces: same head, same cheeks, different moods ───────────────────
  smile: { tone: 'rose', s: [FACE, 'M8.6 14Q12 17.4 15.4 14'], f: CHEEKS, d: EYES },
  laugh: {
    tone: 'rose',
    s: [FACE, 'M8 13.4H16Q15.6 18 12 18Q8.4 18 8 13.4Z', 'M7.8 10.6Q9 9 10.2 10.6', 'M13.8 10.6Q15 9 16.2 10.6'],
    f: CHEEKS,
  },
  sad: { tone: 'sky', s: [FACE, 'M8.8 16.4Q12 13.8 15.2 16.4', 'M7.8 8.9L10.2 7.9', 'M16.2 8.9L13.8 7.9'], f: CHEEKS, d: EYES },
  calm: {
    tone: 'sage',
    s: [FACE, 'M7.8 10.4Q9 11.8 10.2 10.4', 'M13.8 10.4Q15 11.8 16.2 10.4', 'M9.8 14.8Q12 16.2 14.2 14.8'],
    f: CHEEKS,
  },
  surprised: { tone: 'ochre', s: [FACE, circle(12, 15.2, 1.9), 'M7.8 7.6Q9 6.6 10.2 7.4', 'M13.8 7.4Q15 6.6 16.2 7.6'], f: CHEEKS, d: EYES },
  sleepy: {
    tone: 'plum',
    s: [FACE, line(7.8, 10.6, 10.2, 10.6), line(13.8, 10.6, 16.2, 10.6), circle(12, 15.2, 1.2), 'M16.5 2.8H19.8L16.5 6.3H19.8'],
    f: CHEEKS,
  },
  thinking: {
    tone: 'sky',
    s: [FACE, line(9.6, 15.4, 14.4, 14.8), 'M13.6 8Q15 7.2 16.4 7.8'],
    f: CHEEKS,
    d: [dot(9, 10.6), dot(15, 10.3)],
  },
  wink: {
    tone: 'ochre',
    s: [FACE, 'M8.6 14Q12 17.4 15.4 14', 'M13.8 10.5Q15 9.2 16.2 10.5'],
    f: CHEEKS,
    d: [dot(9, 10.3)],
  },
  silly: {
    tone: 'terracotta',
    s: [FACE, 'M8.4 13.8Q12 16.6 15.6 13.8', 'M11 15.3V16.8Q11 18 12.2 18Q13.4 18 13.4 16.8V15.2'],
    f: CHEEKS,
    d: EYES,
  },
  grumpy: {
    tone: 'terracotta',
    s: [FACE, 'M9 16Q12 14.6 15 16', 'M7.6 8.4L10.4 9.4', 'M16.4 8.4L13.6 9.4'],
    f: CHEEKS,
    d: [dot(9.2, 11), dot(14.8, 11)],
  },
  proud: {
    tone: 'ochre',
    s: [FACE, 'M8.6 13.8Q12 17.2 15.4 13.8', 'M7.8 10.4Q9 9 10.2 10.4', 'M13.8 10.4Q15 9 16.2 10.4', 'M18.6 3.2Q18.9 4.6 20.3 4.9Q18.9 5.2 18.6 6.6Q18.3 5.2 16.9 4.9Q18.3 4.6 18.6 3.2Z'],
    f: CHEEKS,
  },
  brave: {
    tone: 'sage',
    s: [FACE, 'M9 14.4Q12 16.4 15 14.4', 'M7.6 8.8L10.4 8.2', 'M16.4 8.8L13.6 8.2'],
    f: CHEEKS,
    d: [dot(9, 10.8), dot(15, 10.8)],
  },
  shy: {
    tone: 'rose',
    s: [FACE, 'M10 14.8Q12 15.8 14 14.8', 'M8 10.8Q9 10 10 10.8', 'M14 10.8Q15 10 16 10.8'],
    f: [circle(7.3, 13.4, 2, 0), circle(16.7, 13.4, 2, 0)],
  },
  love: {
    tone: 'rose',
    s: [FACE, 'M8.6 14Q12 17.4 15.4 14', 'M9 11.6Q7.4 10.4 7.6 9.4Q7.9 8.4 9 9Q10.1 8.4 10.4 9.4Q10.6 10.4 9 11.6Z', 'M15 11.6Q13.4 10.4 13.6 9.4Q13.9 8.4 15 9Q16.1 8.4 16.4 9.4Q16.6 10.4 15 11.6Z'],
    f: CHEEKS,
  },
} satisfies GlyphSet;
