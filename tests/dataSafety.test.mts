import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { finishInterruptedRestore, replaceDataSafely } from '@/services/backup/safeReplace';
import { BACKUP_KEY, createLocalRepository, STORAGE_KEY } from '@/services/repositories/localRepository';
import { createDataCipher } from '@/services/storage/dataCipher';
import { PART_LENGTH, readLarge, removeLarge, writeLarge } from '@/services/storage/largeValue';

// Rare problems with the phone's storage never cost a family its memories.
const store = (globalThis as unknown as { __secureStore: Map<string, string> }).__secureStore;
const plain = <T,>(v: T): T => JSON.parse(JSON.stringify(v));
const demo = createDemoData(DEFAULT_SETTINGS);
const fid = demo.family!.id;
const repo = createLocalRepository();
await repo.replaceAll(demo);

// 1. A read that fails during a save: the save reports it, and nothing stored changes.
const getItem = AsyncStorage.getItem;
AsyncStorage.getItem = async () => {
  throw new Error('storage busy');
};
await assert.rejects(() => repo.saveEntry(fid, { ...demo.entries[0], id: 'lost' }), /storage busy/);
AsyncStorage.getItem = getItem;
assert.deepEqual(await repo.load(), plain(demo));
await repo.saveEntry(fid, { ...demo.entries[0], id: 'later' });
assert.ok((await repo.load())!.entries.some((e) => e.id === 'later'), 'the next save works again');

// 2. The key store briefly gives nothing: no new key, no overwritten data.
const keys = [...store];
store.clear();
const restarted = createLocalRepository(createDataCipher());
const before = await AsyncStorage.getItem(STORAGE_KEY);
await assert.rejects(() => restarted.load(), /key missing/);
await assert.rejects(() => restarted.replaceAll(demo), /key missing/);
assert.equal(store.size, 0, 'no new key while there is data that needs the old one');
assert.equal(await AsyncStorage.getItem(STORAGE_KEY), before);
for (const [k, v] of keys) store.set(k, v);
assert.ok((await restarted.load())!.entries.some((e) => e.id === 'later'), 'readable again once the key is back');

// 3. The key is gone for good: restoring a backup still works, the old data stays aside.
await AsyncStorage.removeItem(BACKUP_KEY);
store.clear();
const newPhone = createDataCipher();
const lost = createLocalRepository(newPhone);
await replaceDataSafely(lost, demo, `${STORAGE_KEY}:before-restore`, newPhone);
assert.deepEqual(await lost.load(), plain(demo));
assert.equal(await AsyncStorage.getItem(BACKUP_KEY), before, 'the unreadable data is kept');
// Two different unreadable versions are both kept.
await AsyncStorage.setItem(STORAGE_KEY, '{broken');
await assert.rejects(() => lost.load());
await lost.setAside!();
assert.equal(await lost.load(), null);
assert.equal((await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(BACKUP_KEY)).length, 2);
await lost.clear();
assert.deepEqual((await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(STORAGE_KEY)), [], '"delete everything" removes the copies too');

// 4. Two first saves at the same moment share one key.
store.clear();
const first = createDataCipher();
const both = await Promise.all([first.encode('1'), first.encode('2')]);
const reader = createDataCipher();
assert.deepEqual(await Promise.all(both.map((v) => reader.decode(v))), ['1', '2']);

// 5. Years of memories: no stored value comes near Android's limit of 2 MB.
const big = createLocalRepository(createDataCipher());
const years = {
  ...demo,
  entries: Array.from({ length: 3000 }, (_, i) => ({ ...demo.entries[0], id: `e${i}`, answers: demo.entries[0].answers.map((a) => ({ ...a, answer: 'Pannenkoeken bij opa in de tuin. '.repeat(5) })) })),
};
await big.replaceAll(years);
const sizes = async () => Promise.all((await AsyncStorage.getAllKeys()).map(async (k) => (await AsyncStorage.getItem(k))!.length));
assert.ok((await sizes()).length > 5 && Math.max(...(await sizes())) <= PART_LENGTH);
assert.equal((await big.load())!.entries.length, 3000);
const count = (await AsyncStorage.getAllKeys()).length;
await big.saveEntry(fid, { ...demo.entries[0], id: 'one more' });
assert.equal((await big.load())!.entries.length, 3001);
assert.ok((await AsyncStorage.getAllKeys()).length <= count + 1, 'old parts are cleaned up');
// A write that stops halfway leaves the previous data complete.
const setItem = AsyncStorage.setItem;
let writes = 0;
AsyncStorage.setItem = async (k, v) => {
  if (++writes === 3) throw new Error('disk full');
  return setItem(k, v);
};
await assert.rejects(() => big.saveEntry(fid, { ...demo.entries[0], id: 'too much' }), /disk full/);
AsyncStorage.setItem = setItem;
assert.equal((await big.load())!.entries.length, 3001);
assert.ok((await AsyncStorage.getAllKeys()).length <= count + 1);
// The restore copy is just as large.
await replaceDataSafely(big, demo, 'copy', createDataCipher());
assert.deepEqual((await AsyncStorage.getAllKeys()).filter((k) => k.startsWith('copy')), []);
assert.equal(await finishInterruptedRestore(big, 'copy'), 'none');
// Back to small data: one value again, no parts left.
assert.deepEqual((await AsyncStorage.getAllKeys()).filter((k) => k.includes(':part:')), []);
await writeLarge('x', 'abcdefg', 3);
assert.equal(await readLarge('x'), 'abcdefg');
await AsyncStorage.removeItem((await AsyncStorage.getAllKeys()).find((k) => k.startsWith('x:part:'))!);
await assert.rejects(() => readLarge('x'), /missing/);
await removeLarge('x');
assert.equal(await readLarge('x'), null);

console.log('dataSafety tests passed');
