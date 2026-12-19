import assert from 'node:assert/strict';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { guestAsMember, isGuest, peopleOf } from '@/domain/family';
import { buildMemoryDays } from '@/domain/memories';
import { exportText } from '@/domain/exportData';
import type { Entry } from '@/domain/types';

// A visitor takes part in one evening only and never joins the family.
const data = createDemoData(DEFAULT_SETTINGS);
const members = data.family!.members;
const guest = { id: 'guest-test', name: 'Oma Fictief' };
const entry: Entry = {
  id: 'e-guest',
  date: '2026-12-01',
  questionId: data.entries[0].questionId,
  speakingOrder: [members[0].id, guest.id],
  answers: [{ memberId: members[0].id, answer: 'Ja' }, { memberId: guest.id, answer: 'Gezellig hier' }],
  guests: [guest],
};

assert.ok(isGuest(entry, guest.id));
assert.ok(!isGuest(entry, members[0].id));
assert.equal(peopleOf(entry, members).length, members.length + 1, 'guest added for that evening');
assert.equal(peopleOf(undefined, members), members, 'no guests: same list');
const g = guestAsMember(guest);
assert.equal(g.firstName, 'Oma Fictief');
assert.equal(g.birthDate, undefined, 'a guest has no age');

// Search finds a guest by name; the export names them.
const days = buildMemoryDays([entry], [], members, 'nl');
assert.ok(days[0].answerKeys.get(guest.id)?.includes('oma fictief'));
const text = exportText({ ...data, entries: [entry], highlights: [] }, 'nl', {
  title: 'T',
  highlights: 'H',
  age: (a) => `${a}`,
  formatDate: (d) => d,
});
assert.ok(text.includes('Oma Fictief: Gezellig hier'));

console.log('guest tests passed');
