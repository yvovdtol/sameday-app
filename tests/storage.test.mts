import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BACKUP_KEY, createLocalRepository } from '@/services/repositories/localRepository';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';

const KEY = 'sameday:data:v1';
const repo = createLocalRepository();

// Round trip.
const demo = createDemoData(DEFAULT_SETTINGS);
await repo.replaceAll(demo);
assert.deepEqual(await repo.load(), JSON.parse(JSON.stringify(demo)));

// Quick successive saves never overwrite each other.
const fid = demo.family!.id;
await Promise.all(demo.entries.slice(0, 5).map((e, i) => repo.saveEntry(fid, { ...e, id: `x${i}` })));
assert.equal((await repo.load())!.entries.filter((e) => e.id.startsWith('x')).length, 5);

// Unreadable data: reported (not treated as empty) and kept aside.
await AsyncStorage.setItem(KEY, '{broken');
await assert.rejects(() => repo.load());
assert.equal(await AsyncStorage.getItem(BACKUP_KEY), '{broken', 'unreadable data is kept');
assert.equal(await AsyncStorage.getItem(KEY), '{broken', 'and never overwritten by a save');
await assert.rejects(() => repo.saveEntry(fid, demo.entries[0]), 'the save says it failed');
assert.equal(await AsyncStorage.getItem(KEY), '{broken');
// A second failure does not replace the first backup.
await AsyncStorage.setItem(KEY, '{other');
await assert.rejects(() => repo.load());
assert.equal(await AsyncStorage.getItem(BACKUP_KEY), '{broken');

console.log('storage tests passed');
