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
