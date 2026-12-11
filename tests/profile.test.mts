import assert from 'node:assert/strict';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createDemoData, DEFAULT_SETTINGS } from '@/data/demoFamily';
import { loadProfile, PROFILE_STORAGE, saveProfile } from '@/services/profile';
import { createLocalRepository } from '@/services/repositories/localRepository';

// The family's own data and the fictional test profile never share storage.
assert.notEqual(PROFILE_STORAGE.main.data, PROFILE_STORAGE.test.data);
assert.notEqual(PROFILE_STORAGE.main.cloud, PROFILE_STORAGE.test.cloud);
assert.equal(PROFILE_STORAGE.main.data, 'sameday:data:v1', 'existing data stays where it is');

const own = createDemoData(DEFAULT_SETTINGS);
own.family!.name = 'Eigen gezin (fictief in deze test)';
const main = createLocalRepository(undefined, PROFILE_STORAGE.main.data);
const test = createLocalRepository(undefined, PROFILE_STORAGE.test.data);
await main.replaceAll(own);
assert.equal(await test.load(), null, 'test profile starts empty');
await test.replaceAll(createDemoData(DEFAULT_SETTINGS));
await test.clear();
assert.equal((await main.load())!.family!.name, own.family!.name, 'clearing the test profile keeps the own family');

// Without a Supabase project (production builds) there is only the own profile.
await saveProfile('test');
assert.equal(await loadProfile(), 'main');
assert.equal(await AsyncStorage.getItem('sameday:profile'), null);

console.log('profile tests passed');
