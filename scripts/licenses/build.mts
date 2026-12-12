/**
 * Builds src/content/licenses.json: the licence notices of the open-source
 * packages and fonts that ship in the app, shown under Settings → Licences.
 * The package list is scripts/licenses/packages.json (see README.md there).
 * --check fails when the generated file is out of date.
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const out = join(root, 'src/content/licenses.json');
const { packages } = JSON.parse(readFileSync(join(root, 'scripts/licenses/packages.json'), 'utf8')) as { packages: string[] };

const MIT = `Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.`;
const COPYRIGHT = /^\s*(copyright\s*(\(c\)|©|\d{4})|\(c\)\s*\d{4}|©)/i;
const texts: string[] = [];
const textIndex = new Map<string, number>();

function addText(body: string): number {
  const key = body.replace(/\s+/g, ' ').trim();
  if (!textIndex.has(key)) {
    textIndex.set(key, texts.length);
    texts.push(body.trim());
  }
  return textIndex.get(key)!;
}

/** Splits a licence file into its copyright lines and the licence text itself. */
function split(raw: string) {
  const lines = raw.replace(/\r/g, '').split('\n');
  const copyright = lines.filter((l) => COPYRIGHT.test(l)).map((l) => l.trim()).slice(0, 5);
  const body = lines.filter((l) => !COPYRIGHT.test(l)).join('\n').replace(/\n{3,}/g, '\n\n');
  return { copyright, body };
}

function licenseFiles(dir: string) {
  return readdirSync(dir)
    .filter((f) => /^(licen[cs]e|copying)/i.test(f))
    .sort((a, b) => a.length - b.length);
}

type Entry = { name: string; version: string; license: string; copyright: string[]; text: number | null };
const entries: Entry[] = [];
const missing: string[] = [];

/** Top-level node_modules first, then one level nested (e.g. node_modules/expo/node_modules). */
function findPackage(name: string): string | null {
  const top = join(root, 'node_modules', name);
  if (existsSync(join(top, 'package.json'))) return top;
  for (const parent of ['expo', 'expo-router', 'react-native']) {
    const nested = join(root, 'node_modules', parent, 'node_modules', name);
    if (existsSync(join(nested, 'package.json'))) return nested;
  }
  return null;
}

for (const name of packages) {
  const dir = findPackage(name);
  if (!dir) {
    missing.push(name);
    continue;
  }
  const pkg = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
  const license = typeof pkg.license === 'string' ? pkg.license : (pkg.license?.type ?? 'zie tekst');
  const files = licenseFiles(dir);
  // Font packages carry the font licence (SIL OFL 1.1) in a separate file.
  for (const file of files) {
    const { copyright, body } = split(readFileSync(join(dir, file), 'utf8'));
    const isFont = /font/i.test(file);
    entries.push({
      name: isFont ? `${name} (lettertype)` : name,
      version: pkg.version,
      license: isFont ? 'OFL-1.1' : license,
      copyright,
      text: addText(body),
    });
  }
  if (!files.length) {
    // No licence file in the npm package: use the licence of the project it comes from,
    // or, for MIT, the standard MIT text with the author named in package.json.
    const home = name.startsWith('@react-native/') ? 'react-native' : name.startsWith('expo-') ? 'expo' : null;
    if (home) {
      const homeDir = findPackage(home)!;
      const { copyright, body } = split(readFileSync(join(homeDir, licenseFiles(homeDir)[0]), 'utf8'));
      entries.push({ name, version: pkg.version, license, copyright, text: addText(body) });
    } else if (license === 'MIT') {
      const author = typeof pkg.author === 'string' ? pkg.author.replace(/\s*<[^>]*>/, '') : pkg.author?.name;
      entries.push({ name, version: pkg.version, license, copyright: author ? [`Copyright (c) ${author}`] : [], text: addText(MIT) });
    } else {
      throw new Error(`Geen licentiebestand en geen standaardtekst voor ${name} (${license})`);
    }
  }
}

if (missing.length) throw new Error(`Niet gevonden in node_modules: ${missing.join(', ')}`);

const json = JSON.stringify({ texts, packages: entries }) + '\n';
if (process.argv.includes('--check')) {
  const current = existsSync(out) ? readFileSync(out, 'utf8') : '';
  if (current !== json) {
    console.error('src/content/licenses.json is niet actueel: draai npm run licenses:build');
    process.exit(1);
  }
  console.log(`Licenties actueel: ${entries.length} onderdelen, ${texts.length} licentieteksten.`);
} else {
  writeFileSync(out, json);
  console.log(`src/content/licenses.json: ${entries.length} onderdelen, ${texts.length} licentieteksten, ${Math.round(json.length / 1024)} kB.`);
}
