import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { withoutMember } from '@/domain/family';
import { BACKUP_KEY, createLocalRepository, STORAGE_KEY } from '@/services/repositories/localRepository';

// Deleting a member for good removes everything they said.
const data = createDemoData(DEFAULT_SETTINGS);
const id = data.family!.members[2].id;
assert.ok(data.entries.some((e) => e.answers.some((a) => a.memberId === id)), 'fixture has answers');
const after = withoutMember(data, id);
assert.ok(!after.family!.members.some((m) => m.id === id));
assert.ok(!after.entries.some((e) => e.answers.some((a) => a.memberId === id) || e.speakingOrder.includes(id)));
assert.ok(!after.highlights.some((h) => h.memberId === id));
assert.ok(!after.specialDays.some((d) => d.memberId === id));
assert.ok(after.entries.every((e) => e.answers.length > 0), 'no empty evenings remain');
assert.equal(after.family!.members.length, data.family!.members.length - 1, 'others stay');

// "Delete all data" also removes the copy kept aside when data could not be read.
const repo = createLocalRepository(undefined, STORAGE_KEY);
await repo.replaceAll(data);
await AsyncStorage.setItem(BACKUP_KEY, 'sdenc1:onleesbaar');
await repo.clear();
assert.equal(await AsyncStorage.getItem(STORAGE_KEY), null);
assert.equal(await AsyncStorage.getItem(BACKUP_KEY), null);

console.log('deletion tests passed');
