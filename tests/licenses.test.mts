import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

// Every runtime dependency must be in the licence overview, except web-only and build-only packages.
const NOT_IN_ANDROID_APP = ['eslint-config-expo', 'react-dom', 'react-native-web'];
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const { packages } = JSON.parse(readFileSync('scripts/licenses/packages.json', 'utf8')) as { packages: string[] };
const missing = Object.keys(pkg.dependencies).filter((d) => !packages.includes(d) && !NOT_IN_ANDROID_APP.includes(d));
assert.deepEqual(missing, [], 'add new dependencies to scripts/licenses/packages.json (see README there)');

// Each part has its makers' notice and its licence text; the fonts carry the SIL OFL.
const licenses = JSON.parse(readFileSync('src/content/licenses.json', 'utf8'));
for (const e of licenses.packages) {
  assert.ok(e.copyright.length > 0, `${e.name}: copyright notice`);
  assert.ok(e.text !== null && licenses.texts[e.text], `${e.name}: licence text`);
}
for (const font of ['@expo-google-fonts/fraunces (lettertype)', '@expo-google-fonts/inter (lettertype)', '@expo-google-fonts/lora (lettertype)']) {
  const e = licenses.packages.find((p: { name: string }) => p.name === font);
  assert.ok(e && /SIL Open Font License/.test(licenses.texts[e.text]), font);
}

// The generated file matches node_modules.
execFileSync(process.execPath, ['--no-warnings', 'scripts/licenses/build.mts', '--check'], { stdio: 'pipe' });

console.log('licence tests passed');
