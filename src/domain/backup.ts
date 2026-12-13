/**
 * Encrypted backup file (docs/PROJECTBESLUITEN.md, B1–B6).
 *
 * The family keeps the file wherever they like (Drive, iCloud, OneDrive, a
 * computer); SameDay never receives it. Only someone with the recovery code
 * can open it.
 *
 * File (JSON, all binary values base64):
 *   { format: 'sameday-backup', version: 1,
 *     kdf: { name: 'scrypt', N, r, p, salt },
 *     cipher: 'xchacha20-poly1305', nonce, data, check }
 *
 * - Key: scrypt(recovery code, salt) → 32 bytes. scrypt is a proven,
 *   memory-hard key derivation function (RFC 7914).
 * - Contents: XChaCha20-Poly1305, the same authenticated cipher as the data on
 *   the device. The header is bound to the contents (associated data), so any
 *   change to either is detected before anything is used.
 * - `check` is a plain SHA-256 fingerprint. It is not a security feature: it
 *   only tells "the file is damaged" apart from "the code is wrong".
 * - The contents are versioned (`schema`). Older backups are upgraded with
 *   migrateData; files from a newer app version are refused, never guessed.
 *
 * Pure logic, no device access: the services layer reads and writes files.
 */
import { xchacha20poly1305 } from '@noble/ciphers/chacha.js';
import { scryptAsync } from '@noble/hashes/scrypt.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { migrateData } from '@/data/migrate';
import { sanitizeAccess, type AccessRecord } from '@/domain/access';
import type { AppData } from '@/domain/types';
import { fromBase64, toBase64, toHex, utf8Decode, utf8Encode } from '@/utils/bytes';

export const BACKUP_FORMAT = 'sameday-backup';
/** Container version: how the file is encrypted. */
export const BACKUP_VERSION = 1;
/** Contents version: how the family data inside is shaped. */
export const BACKUP_SCHEMA = 1;
export const BACKUP_EXTENSION = 'sameday';
export const BACKUP_MIME = 'application/octet-stream';

/**
 * scrypt cost. Stored in each file, so it can be changed later; files with
 * any cost within the limits below stay readable.
 *
 * 2^14 (16 MiB, the scrypt paper's interactive setting) and not higher: the
 * recovery code is always made by the app from 120 random bits, never chosen
 * by a person, so guessing it is infeasible whatever the cost. The cost is
 * defence in depth; a higher one only made backups slow on phones (2^15 took
 * about 10 seconds on an Android test phone, December 2026).
 */
export const KDF = { N: 2 ** 14, r: 8, p: 1 } as const;
// Limits for files from outside: protects against absurd settings in a crafted file.
const MIN_N = 2 ** 14;
const MAX_N = 2 ** 17;
const MAX_FILE_CHARS = 64 * 1024 * 1024;
const SALT_BYTES = 16;
const NONCE_BYTES = 24;

export type Random = (n: number) => Promise<Uint8Array>;

// --- recovery code ---

/** Crockford base32: no I, L, O or U, so the code is easy to read aloud and type. */
const ALPHABET = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const RANDOM_CHARS = 24; // 24 × 5 = 120 random bits
const CODE_CHARS = RANDOM_CHARS + 1; // plus one check character for typos

/**
 * Weighted sum modulo 32 with odd weights: any single wrong character always
 * changes the result, and so do almost all swapped neighbours.
 */
function checkChar(chars: string): string {
  let sum = 0;
  for (let i = 0; i < chars.length; i++) sum += (2 * i + 1) * ALPHABET.indexOf(chars[i]);
  return ALPHABET[sum % 32];
}

/** A new recovery code: 25 characters, shown in five groups of five. */
export async function generateRecoveryCode(random: Random): Promise<string> {
  const bytes = await random(RANDOM_CHARS);
  if (bytes.length !== RANDOM_CHARS) throw new Error('random source failed');
  // 256 is a multiple of 32, so taking each byte modulo 32 is unbiased.
  const body = Array.from(bytes, (b) => ALPHABET[b % 32]).join('');
  return body + checkChar(body);
}

/** Accepts lower case, spaces, dashes and the look-alikes I/L (→1) and O (→0). */
export function normalizeRecoveryCode(input: string): string {
  return input
    .toUpperCase()
    .replace(/[\s\-–—_.]/g, '')
    .replace(/[IL]/g, '1')
    .replace(/O/g, '0');
}

export function isValidRecoveryCode(input: string): boolean {
  const code = normalizeRecoveryCode(input);
  if (code.length !== CODE_CHARS || [...code].some((c) => !ALPHABET.includes(c))) return false;
  return checkChar(code.slice(0, RANDOM_CHARS)) === code[RANDOM_CHARS];
}

export const formatRecoveryCode = (code: string) =>
  normalizeRecoveryCode(code).replace(/(.{5})(?=.)/g, '$1-');

// --- the file ---

export interface BackupContents {
  schema: number;
  createdAt: string;
  app: { version: string };
  data: AppData;
  /** Trial start and last use; never grants paid access by itself. */
  access?: AccessRecord;
}

interface Container {
  format: typeof BACKUP_FORMAT;
  version: number;
  kdf: { name: 'scrypt'; N: number; r: number; p: number; salt: string };
  cipher: 'xchacha20-poly1305';
  nonce: string;
  data: string;
  check: string;
}

const associatedData = (c: Pick<Container, 'version' | 'kdf' | 'cipher'>) =>
  utf8Encode(`${BACKUP_FORMAT}|${c.version}|${c.kdf.name}|${c.kdf.N}|${c.kdf.r}|${c.kdf.p}|${c.kdf.salt}|${c.cipher}`);

const fingerprint = (c: Pick<Container, 'version' | 'kdf' | 'cipher' | 'nonce' | 'data'>) =>
  toHex(sha256(utf8Encode(`${utf8Decode(associatedData(c))}|${c.nonce}|${c.data}`))).slice(0, 32);

const deriveKey = (code: string, salt: Uint8Array, kdf: { N: number; r: number; p: number }) =>
  scryptAsync(utf8Encode(normalizeRecoveryCode(code)), salt, { ...kdf, dkLen: 32, asyncTick: 50 });

export function backupFileName(date: string): string {
  return `sameday-backup-${date}.${BACKUP_EXTENSION}`;
}

/** Encrypt the family data into the text of a backup file. */
export function createBackupFile(
  input: { data: AppData; access?: AccessRecord; appVersion: string; now: Date },
  code: string,
  random: Random,
  kdf: { N: number; r: number; p: number } = KDF,
): Promise<string> {
  const contents: BackupContents = {
    schema: BACKUP_SCHEMA,
    createdAt: input.now.toISOString(),
    app: { version: input.appVersion },
    data: input.data,
    ...(input.access && Object.keys(input.access).length ? { access: input.access } : null),
  };
  return sealBackup(contents, code, random, kdf);
}

/** The encryption step on its own (also used by tests to build older or newer files). */
export async function sealBackup(
  contents: unknown,
  code: string,
  random: Random,
  kdf: { N: number; r: number; p: number } = KDF,
  version: number = BACKUP_VERSION,
): Promise<string> {
  if (!isValidRecoveryCode(code)) throw new Error('invalid recovery code');
  const salt = await random(SALT_BYTES);
  const nonce = await random(NONCE_BYTES);
  if (salt.length !== SALT_BYTES || nonce.length !== NONCE_BYTES) throw new Error('random source failed');
  const head = {
    version,
    kdf: { name: 'scrypt' as const, ...kdf, salt: toBase64(salt) },
    cipher: 'xchacha20-poly1305' as const,
  };
  const key = await deriveKey(code, salt, kdf);
  const sealed = xchacha20poly1305(key, nonce, associatedData(head)).encrypt(utf8Encode(JSON.stringify(contents)));
  const body = { ...head, nonce: toBase64(nonce), data: toBase64(sealed) };
  const container: Container = { format: BACKUP_FORMAT, ...body, check: fingerprint(body) };
  return JSON.stringify(container);
}

/** Recompute the damage fingerprint (tests use it to simulate a deliberately edited file). */
export const _fingerprint = (c: Pick<Container, 'version' | 'kdf' | 'cipher' | 'nonce' | 'data'>) => fingerprint(c);

export type BackupError =
  /** Not a SameDay backup at all (another file was chosen). */
  | 'notBackup'
  /** Made by a newer SameDay version: update the app first. */
  | 'newerVersion'
  /** The file was changed or cut off. */
  | 'damaged'
  /** The recovery code does not open this file. */
  | 'wrongCode'
  /** The code has a typo (wrong length or check character). */
  | 'invalidCode';

export class BackupOpenError extends Error {
  readonly reason: BackupError;
  constructor(reason: BackupError) {
    super(reason);
    this.reason = reason;
  }
}

const isInt = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n);

/** Read the outside of a file without the code. Throws BackupOpenError. */
export function parseBackupFile(text: string): Container {
  if (typeof text !== 'string' || text.length > MAX_FILE_CHARS) throw new BackupOpenError('notBackup');
  let c: Partial<Container> & Record<string, unknown>;
  try {
    c = JSON.parse(text);
  } catch {
    // A cut-off backup still starts like one.
    throw new BackupOpenError(text.trimStart().startsWith(`{"format":"${BACKUP_FORMAT}"`) ? 'damaged' : 'notBackup');
  }
  if (!c || typeof c !== 'object' || c.format !== BACKUP_FORMAT) throw new BackupOpenError('notBackup');
  if (!isInt(c.version) || c.version < 1) throw new BackupOpenError('damaged');
  if (c.version > BACKUP_VERSION) throw new BackupOpenError('newerVersion');
  const k = c.kdf;
  if (
    !k ||
    k.name !== 'scrypt' ||
    !isInt(k.N) ||
    k.N < MIN_N ||
    k.N > MAX_N ||
    (k.N & (k.N - 1)) !== 0 ||
    k.r !== 8 ||
    k.p !== 1 ||
    typeof k.salt !== 'string' ||
    c.cipher !== 'xchacha20-poly1305' ||
    typeof c.nonce !== 'string' ||
    typeof c.data !== 'string' ||
    typeof c.check !== 'string'
  ) {
    throw new BackupOpenError('damaged');
  }
  if (fingerprint(c as Container) !== c.check) throw new BackupOpenError('damaged');
  return c as Container;
}

/** Minimal shape check before the data is upgraded and shown. */
export function looksLikeAppData(d: unknown): d is AppData {
  if (!d || typeof d !== 'object') return false;
  const v = d as Record<string, unknown>;
  if (!v.settings || typeof v.settings !== 'object') return false;
  if (!Array.isArray(v.entries)) return false;
  if (v.highlights !== undefined && !Array.isArray(v.highlights)) return false;
  if (v.specialDays !== undefined && !Array.isArray(v.specialDays)) return false;
  const f = v.family as Record<string, unknown> | null | undefined;
  if (f !== null && f !== undefined) {
    if (typeof f !== 'object' || typeof f.id !== 'string' || !Array.isArray(f.members)) return false;
    for (const m of f.members as Record<string, unknown>[]) {
      if (!m || typeof m.id !== 'string' || typeof m.firstName !== 'string') return false;
    }
  }
  for (const e of v.entries as Record<string, unknown>[]) {
    if (!e || typeof e.id !== 'string' || typeof e.date !== 'string' || typeof e.questionId !== 'string') return false;
    if (!Array.isArray(e.answers)) return false;
  }
  return true;
}

export interface OpenedBackup {
  createdAt: string;
  appVersion: string;
  /** Upgraded to the current model. */
  data: AppData;
  access?: AccessRecord;
}

/** Decrypt, check and upgrade a backup. Throws BackupOpenError; changes nothing. */
export async function openBackupFile(text: string, code: string): Promise<OpenedBackup> {
  const c = parseBackupFile(text);
  if (!isValidRecoveryCode(code)) throw new BackupOpenError('invalidCode');
  let salt: Uint8Array;
  let nonce: Uint8Array;
  let sealed: Uint8Array;
  try {
    salt = fromBase64(c.kdf.salt);
    nonce = fromBase64(c.nonce);
    sealed = fromBase64(c.data);
  } catch {
    throw new BackupOpenError('damaged');
  }
  if (salt.length !== SALT_BYTES || nonce.length !== NONCE_BYTES || sealed.length < 17) throw new BackupOpenError('damaged');
  const key = await deriveKey(code, salt, c.kdf);
  let plain: string;
  try {
    plain = utf8Decode(xchacha20poly1305(key, nonce, associatedData(c)).decrypt(sealed));
  } catch {
    // The fingerprint matched, so the file is intact: the code is wrong.
    throw new BackupOpenError('wrongCode');
  }
  let contents: Partial<BackupContents>;
  try {
    contents = JSON.parse(plain);
  } catch {
    throw new BackupOpenError('damaged');
  }
  if (!isInt(contents.schema) || contents.schema < 1) throw new BackupOpenError('damaged');
  if (contents.schema > BACKUP_SCHEMA) throw new BackupOpenError('newerVersion');
  if (!looksLikeAppData(contents.data)) throw new BackupOpenError('damaged');
  const { data } = migrateData(contents.data);
  const access = sanitizeAccess(contents.access);
  return {
    createdAt: typeof contents.createdAt === 'string' ? contents.createdAt : '',
    appVersion: typeof contents.app?.version === 'string' ? contents.app.version : '',
    data,
    ...(access ? { access } : null),
  };
}

/** What the family sees before confirming a restore. */
export function backupSummary(data: AppData) {
  return {
    familyName: data.family?.name ?? '',
    members: data.family?.members.filter((m) => !m.archived).length ?? 0,
    evenings: data.entries.length,
    answers: data.entries.reduce((n, e) => n + e.answers.filter((a) => a.answer?.trim()).length, 0),
    highlights: data.highlights.length,
    specialDays: data.specialDays.length,
  };
}
