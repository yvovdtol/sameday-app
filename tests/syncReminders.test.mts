import assert from 'node:assert/strict';

// Overlapping plans (app opened, permission given and settings saved at the same moment) never give double reminders.
const planned: { content: { body: string } }[] = [];
const wait = () => new Promise((r) => setTimeout(r, 2));
(globalThis as Record<string, unknown>).__notifications = {
  cancelAll: async () => { await wait(); planned.length = 0; },
  schedule: async (r: { content: { body: string } }) => { await wait(); planned.push(r); },
};
const { syncReminders } = await import('@/services/reminders');
const plan = (body: string) => ({
  channelName: 'x',
  reminders: [1, 2, 3].map((d) => ({ at: new Date(Date.now() + d * 86_400_000), title: 't', body })),
});
const results = await Promise.all([syncReminders(plan('old')), syncReminders(plan('old')), syncReminders(plan('new'))]);
assert.deepEqual(results, ['scheduled', 'scheduled', 'scheduled']);
assert.deepEqual(planned.map((p) => p.content.body), ['new', 'new', 'new'], 'only the last plan remains, once');
await syncReminders({ channelName: 'x', reminders: [] });
assert.equal(planned.length, 0, 'switching off clears everything');
console.log('syncReminders tests passed');
