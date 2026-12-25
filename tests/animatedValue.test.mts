import { readdirSync, readFileSync } from 'node:fs';
import { plainNumber, rgba } from '@/theme/animatedValue';

let ok = true;
const check = (c: boolean, m: string) => { if (!c) ok = false; console.log(c ? 'ok  ' : 'FAIL', m); };

// The pattern for a number in a colour, read from the installed Reanimated: anything
// else makes it throw on the UI thread, and that stops the whole app.
const source = readFileSync('node_modules/react-native-reanimated/src/Colors.ts', 'utf8');
const pattern = source.match(/const NUMBER: string = '([^']+)'/)?.[1].replaceAll('\\\\', '\\');
check(!!pattern, 'the number pattern of Reanimated is found');
const accepted = new RegExp(`^rgba\\(\\s*(${pattern})\\s*,\\s*(${pattern})\\s*,\\s*(${pattern})\\s*,\\s*(${pattern})\\s*\\)$`);

check(!accepted.test(`rgba(196, 122, 90, ${6.6e-8})`), 'a bare tiny number is indeed refused (the white screen of version 1.0)');

const tiny = Array.from({ length: 400 }, (_, i) => 10 ** (-i / 20));
const values = [0, 1, -0, -1e-9, 1 + 1e-9, ...tiny, ...tiny.map((v) => 1 - v)];
check(values.every((v) => accepted.test(rgba(196, 122, 90, v))), 'every opacity between 0 and 1 gives a valid colour');
check(rgba(196, 122, 90, 0) === 'rgba(196, 122, 90, 0)' && rgba(196, 122, 90, 1) === 'rgba(196, 122, 90, 1)', 'begin and end colour unchanged');
check([...values, ...values.map((v) => v * -90)].every((v) => !String(plainNumber(v)).includes('e')), 'never scientific notation');

// No animated value may be put in a text without the helpers.
const files = readdirSync('src', { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));
const bare = files.filter((f) => /\$\{(?!plainNumber\()[^}]*\.(get\(\)|value\b)[^}]*\}(deg|rad|%|\))/.test(readFileSync(`src/${f}`, 'utf8')));
check(files.length > 50 && bare.length === 0, `no bare animated number in a colour, angle or size ${bare.join(', ')}`);

if (!ok) process.exit(1);
