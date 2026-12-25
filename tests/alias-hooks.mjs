import { existsSync, statSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
const SRC = fileURLToPath(new URL('../src', import.meta.url));
function find(base) {
  for (const c of [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts')]) {
    if (existsSync(c) && statSync(c).isFile()) return c;
  }
  return null;
}
export async function resolve(spec, ctx, next) {
  if (spec === 'expo-crypto') return { url: 'data:text/javascript,export const randomUUID = () => crypto.randomUUID(); export const getRandomBytesAsync = async (n) => crypto.getRandomValues(new Uint8Array(n));', shortCircuit: true };
  if (spec === 'expo-localization') return { url: 'data:text/javascript,export const getLocales = () => [{ languageCode: "nl", regionCode: "NL" }]; export const getCalendars = () => [{ timeZone: "Europe/Amsterdam" }];', shortCircuit: true };
  if (spec === '@react-native-async-storage/async-storage') return { url: 'data:text/javascript,const m=new Map(); export default { getItem: async (k) => m.get(k) ?? null, setItem: async (k, v) => { m.set(k, v); }, removeItem: async (k) => { m.delete(k); }, multiRemove: async (ks) => { for (const k of ks) m.delete(k); }, getAllKeys: async () => [...m.keys()] };', shortCircuit: true };
  if (spec === 'expo-secure-store') return { url: 'data:text/javascript,const m = (globalThis.__secureStore ??= new Map()); export const AFTER_FIRST_UNLOCK = 0; export const AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY = 1; export const isAvailableAsync = async () => globalThis.__secureStoreAvailable !== false; export const getItemAsync = async (k) => m.get(k) ?? null; export const setItemAsync = async (k, v) => { m.set(k, v); }; export const deleteItemAsync = async (k) => { m.delete(k); };', shortCircuit: true };
  if (spec === 'react-native') return { url: 'data:text/javascript,export const Platform = { OS: "ios" };', shortCircuit: true };
  if (spec === 'expo-notifications') return { url: 'data:text/javascript,const n = () => globalThis.__notifications; export const AndroidImportance = { DEFAULT: 3 }; export const IosAuthorizationStatus = { PROVISIONAL: 3 }; export const SchedulableTriggerInputTypes = { DATE: "date" }; export const setNotificationHandler = () => undefined; export const getPermissionsAsync = async () => ({ granted: true, status: "granted" }); export const cancelAllScheduledNotificationsAsync = () => n().cancelAll(); export const scheduleNotificationAsync = (r) => n().schedule(r);', shortCircuit: true };
  let base = null;
  if (spec.startsWith('@/')) base = path.join(SRC, spec.slice(2));
  else if ((spec.startsWith('./') || spec.startsWith('../')) && ctx.parentURL?.startsWith('file:')) {
    base = path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec);
  }
  if (base) {
    const f = find(base);
    if (f) return { url: pathToFileURL(f).href, shortCircuit: true };
  }
  return next(spec, ctx);
}
