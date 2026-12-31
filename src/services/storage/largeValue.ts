import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * Long texts in AsyncStorage. Android cannot read back one stored value above
 * about 2 MB ("Row too big to fit into CursorWindow"), while writing it works:
 * a family that has used SameDay for years would suddenly not be able to open
 * its memories. So a long text is cut into parts.
 *
 * - A short text is stored under its own key, exactly as before.
 * - A long text: first all parts are written under new keys, then the key itself
 *   is pointed at them, then the previous parts are removed. If the app stops
 *   halfway, the previous text is still complete.
 */
const PARTS_PREFIX = 'sdparts1:';
/** The stored text is plain ASCII once encrypted (base64), so 1 character = 1 byte; plain JSON at most 3. */
export const PART_LENGTH = 400_000;

const partsBase = (key: string) => `${key}:part:`;
const partKeys = (base: string, id: string, count: number) => Array.from({ length: count }, (_, i) => `${base}${id}:${i}`);

/** Points at the parts: `sdparts1:<count>:<id>:<base key>`. */
function parsePointer(raw: string): string[] | null {
  if (!raw.startsWith(PARTS_PREFIX)) return null;
  const [, count, id, ...base] = raw.split(':');
  return partKeys(base.join(':'), id, Number(count));
}

/** The stored text, with parts put together. Throws when a part is missing. */
export async function readLarge(key: string): Promise<string | null> {
  const raw = await AsyncStorage.getItem(key);
  const parts = raw ? parsePointer(raw) : null;
  if (!parts) return raw;
  const texts: string[] = [];
  // One by one: together they could be too large for one read again.
  for (const p of parts) {
    const text = await AsyncStorage.getItem(p);
    if (text === null) throw new Error('part of the stored data is missing');
    texts.push(text);
  }
  return texts.join('');
}

let counter = 0;
export async function writeLarge(key: string, value: string, partLength = PART_LENGTH): Promise<void> {
  const previous = await AsyncStorage.getItem(key).catch(() => null);
  if (value.length <= partLength) {
    await AsyncStorage.setItem(key, value);
  } else {
    const base = partsBase(key);
    const id = `${Date.now().toString(36)}${(counter++).toString(36)}`;
    const count = Math.ceil(value.length / partLength);
    const keys = partKeys(base, id, count);
    try {
      for (const [i, k] of keys.entries()) await AsyncStorage.setItem(k, value.slice(i * partLength, (i + 1) * partLength));
      await AsyncStorage.setItem(key, `${PARTS_PREFIX}${count}:${id}:${base}`);
    } catch (err) {
      await AsyncStorage.multiRemove(keys).catch(() => undefined);
      throw err;
    }
  }
  const old = previous ? parsePointer(previous) : null;
  if (old) await AsyncStorage.multiRemove(old).catch(() => undefined);
}

/** Remove the text with all its parts, also parts left by a write that stopped halfway. */
export async function removeLarge(key: string): Promise<void> {
  const all = await AsyncStorage.getAllKeys().catch(() => [] as readonly string[]);
  await AsyncStorage.multiRemove([key, ...all.filter((k) => k.startsWith(partsBase(key)))]);
}
