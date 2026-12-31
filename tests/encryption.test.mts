import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BACKUP_KEY, createLocalRepository } from '@/services/repositories/localRepository';
import { _test, createDataCipher, ENCRYPTED_PREFIX } from '@/services/storage/dataCipher';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';

const KEY = 'sameday:data:v1';
const g = globalThis as unknown as { __secureStore: Map<string, string>; __secureStoreAvailable?: boolean };

// Byte helpers survive every kind of character (accents, emoji, other scripts).
const sample = 'Héllo 你好 مرحبا 😀 ü\u0000end';
assert.equal(_test.utf8Decode(_test.utf8Encode(sample)), sample);
assert.deepEqual(_test.utf8Encode(sample), new TextEncoder().encode(sample));
for (const n of [0, 1, 2, 3, 4, 31, 32, 33]) {
  const bytes = crypto.getRandomValues(new Uint8Array(n));
  assert.equal(_test.toBase64(bytes), Buffer.from(bytes).toString('base64'));
  assert.deepEqual(_test.fromBase64(_test.toBase64(bytes)), bytes);
}

// Fictional demo data is stored encrypted: no names or answers readable.
const demo = createDemoData(DEFAULT_SETTINGS);
const repo = createLocalRepository();
await repo.replaceAll(demo);
const stored = (await AsyncStorage.getItem(KEY))!;
assert.ok(stored.startsWith(ENCRYPTED_PREFIX), 'data is encrypted at rest');
for (const m of demo.family!.members) assert.ok(!stored.includes(m.name), `name ${m.name} not readable`);
assert.ok(!stored.includes(demo.entries[0].answers[0]?.text ?? '§'), 'answers not readable');
assert.deepEqual(await repo.load(), JSON.parse(JSON.stringify(demo)));
assert.equal(g.__secureStore.size, 1, 'one key in the secure store');
assert.ok(![...g.__secureStore.values()].some((v) => stored.includes(v)), 'key not next to the data');

// Every save uses a fresh nonce.
await repo.replaceAll(demo);
assert.notEqual(await AsyncStorage.getItem(KEY), stored);

// A new app start (new repository) reads with the same stored key.
assert.deepEqual(await createLocalRepository(createDataCipher()).load(), JSON.parse(JSON.stringify(demo)));

// Data from older versions (plain JSON) is read, then encrypted on the next save.
await AsyncStorage.setItem(KEY, JSON.stringify(demo));
const legacy = createLocalRepository();
assert.equal((await legacy.load())!.family!.id, demo.family!.id);
await legacy.setOnboarded(true);
assert.ok((await AsyncStorage.getItem(KEY))!.startsWith(ENCRYPTED_PREFIX), 'migrated on save');
assert.equal((await legacy.load())!.onboarded, true);

// Tampering is detected: reported, kept aside and never overwritten.
const good = (await AsyncStorage.getItem(KEY))!;
const flipped = good.slice(0, -6) + (good.at(-6) === 'A' ? 'B' : 'A') + good.slice(-5);
await AsyncStorage.setItem(KEY, flipped);
await assert.rejects(() => createLocalRepository().load());
assert.equal(await AsyncStorage.getItem(BACKUP_KEY), flipped);
await assert.rejects(() => createLocalRepository().setOnboarded(false));
assert.equal(await AsyncStorage.getItem(KEY), flipped, 'unreadable data is not overwritten');
await AsyncStorage.removeItem(BACKUP_KEY);

// A missing key never silently creates a new one while reading.
await AsyncStorage.setItem(KEY, good);
const savedKeys = new Map(g.__secureStore);
g.__secureStore.clear();
await assert.rejects(() => createLocalRepository(createDataCipher()).load(), /key missing/);
assert.equal(g.__secureStore.size, 0, 'no key created while reading');
for (const [k, v] of savedKeys) g.__secureStore.set(k, v);
await AsyncStorage.removeItem(BACKUP_KEY);

// A broken key store must fail the save, not lose data.
const failing = createDataCipher(
  { isAvailableAsync: async () => true, getItemAsync: async () => null, setItemAsync: async () => {} },
  async (n) => crypto.getRandomValues(new Uint8Array(n)),
  async () => false,
);
await assert.rejects(() => failing.encode('{}'), /could not store/);

// Without a secure key store (web preview) data stays plain JSON, as before.
g.__secureStoreAvailable = false;
const web = createLocalRepository(createDataCipher());
await web.replaceAll(demo);
assert.ok((await AsyncStorage.getItem(KEY))!.startsWith('{'));
assert.equal((await web.load())!.family!.id, demo.family!.id);
g.__secureStoreAvailable = true;

console.log('encryption tests passed');
