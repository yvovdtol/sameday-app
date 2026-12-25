import assert from 'node:assert/strict';
import { completedQuestions, mayRequestReview, parseReviewRecord, REVIEW_RULES, withRequest } from '@/domain/review';
import type { Entry } from '@/domain/types';

const DAY = 24 * 60 * 60 * 1000;
const now = new Date('2027-06-01T19:00:00Z');
const ago = (days: number) => new Date(now.getTime() - days * DAY).toISOString();

const entry = (i: number, extra: Partial<Entry> = {}): Entry => ({
  id: `e${i}`,
  date: `2027-05-${String(i + 1).padStart(2, '0')}`,
  questionId: 'q',
  speakingOrder: ['a', 'b'],
  answers: [
    { memberId: 'a', answer: 'ja' },
    { memberId: 'b', answer: undefined },
  ],
  ...extra,
});

// Finished questions: everyone had a turn and at least one real answer.
assert.equal(completedQuestions([entry(0), entry(1)]), 2);
assert.equal(completedQuestions([entry(0, { answers: [{ memberId: 'a', answer: 'ja' }] })]), 0, 'b still open');
assert.equal(completedQuestions([entry(0, { answers: [{ memberId: 'a' }, { memberId: 'b' }] })]), 0, 'everyone skipped');
assert.equal(completedQuestions([entry(0, { answers: [] })]), 0);

const never = { requests: [] };
// Not before five finished questions.
assert.equal(mayRequestReview(never, REVIEW_RULES.minCompleted - 1, now), false);
assert.equal(mayRequestReview(never, REVIEW_RULES.minCompleted, now), true);

// At least 90 days apart.
assert.equal(mayRequestReview({ requests: [ago(89)] }, 20, now), false);
assert.equal(mayRequestReview({ requests: [ago(90)] }, 20, now), true);

// At most three in a year.
assert.equal(mayRequestReview({ requests: [ago(300), ago(200), ago(100)] }, 50, now), false);
assert.equal(mayRequestReview({ requests: [ago(400), ago(200), ago(100)] }, 50, now), true);

// A stored record survives updates and odd content.
assert.deepEqual(parseReviewRecord(null), never);
assert.deepEqual(parseReviewRecord('not json'), never);
assert.deepEqual(parseReviewRecord('{"requests":[1,"2027-01-01T00:00:00.000Z"]}'), { requests: ['2027-01-01T00:00:00.000Z'] });
const added = withRequest(never, now);
assert.deepEqual(added, { requests: [now.toISOString()] });
assert.equal(mayRequestReview(added, 50, now), false, 'just asked');
let many = never;
for (let i = 0; i < 20; i++) many = withRequest(many, new Date(now.getTime() + i * DAY));
assert.equal(many.requests.length, REVIEW_RULES.maxPerYear * 2, 'record stays small');

console.log('review tests OK');
