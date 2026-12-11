import { test } from 'node:test';
import assert from 'node:assert/strict';
import { postText } from '../generator/manual.mjs';

test('POST.txt bevat caption, alt-tekst, story en /posted, en waarschuwt bij niet-goedgekeurd', () => {
  const it = { id: 'P99', kind: 'carousel', story: true, date: '2026-12-31', status: 'pending' };
  const t = postText(it, { slides: ['a', 'b'], video: null, story: 's', storyNote: 'Vraagsticker', caption: 'Hello table', alt: 'A card' });
  assert.match(t, /NOG NIET GOEDGEKEURD/);
  assert.match(t, /Hello table/);
  assert.match(t, /A card/);
  assert.match(t, /Meerdere selecteren/);
  assert.match(t, /story\.png/);
  assert.match(t, /\/posted P99/);
  assert.doesNotMatch(postText({ ...it, status: 'approved' }, { slides: ['a'], caption: 'x' }), /NOG NIET/);
});

test('Reel-pakket: tijd in Nederlandse tijd, openingszin, audiosuggestie en de Story van de dag', async () => {
  const { localTime } = await import('../generator/manual.mjs');
  assert.equal(localTime('2026-12-14', '19:00Z'), '20:00');
  assert.equal(localTime('2027-07-01', '19:00Z'), '21:00');
  const it = { id: 'R99', kind: 'reel', date: '2026-12-14', time: '19:00Z', status: 'approved' };
  const t = postText(it, { slides: [], video: 'v.mp4', story: null, caption: 'Hi\n\n#SameDayQuestion #FamilyDinner', hashtags: '#SameDayQuestion #FamilyDinner', alt: '' },
    { day: { storyTime: '16:00Z' }, spec: { hook: 'Christmas dinner, a summary:', audio: 'Zachte piano' }, story: { id: 'P98', status: 'pending', src: { story: 's.png', storyNote: 'Poll-sticker' } } });
  assert.match(t, /Reel: 20:00/);
  assert.match(t, /Story: 17:00/);
  assert.match(t, /Christmas dinner, a summary:/);
  assert.match(t, /Zachte piano/);
  assert.match(t, /Poll-sticker/);
  assert.match(t, /Story: P98 \(NOG NIET GOEDGEKEURD/);
  assert.match(t, /\/posted P98/);
  assert.match(t, /== Hashtags/);
});
