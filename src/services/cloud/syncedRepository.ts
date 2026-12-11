import type { AppData } from '@/domain/types';
import type { SameDayRepository } from '@/services/repositories/types';

/**
 * Cloud copy of the family's data (beta, staging only).
 *
 * The device stays the source of truth: every change is first saved locally
 * (encrypted, see dataCipher.ts), exactly as without an account. When the
 * family has linked this device to its cloud family, the change is also
 * marked "to send". A flush sends the marked parts to the cloud; when the
 * phone is offline or the cloud refuses, the marks stay and are sent later.
 *
 * The queue only holds which parts changed (ids and dates), never names or
 * answers: those are read from the local store at the moment of sending.
 *
 * Not (yet) covered: receiving changes made on another phone. A family uses
 * one phone per account during the beta; see docs/ARCHITECTURE.md.
 */

export type SyncKey = string; // 'family' | 'settings' | 'meta' | 'onboarded' | `entry:${id}` | `highlights:${date}`

export interface SyncState {
  /** Cloud family this device is linked to; null when not linked. */
  familyId: string | null;
  /** Parts changed locally that the cloud does not have yet. */
  dirty: SyncKey[];
  /** ISO time of the last complete send. */
  lastSyncedAt: string | null;
}

export interface SyncStateStore {
  get(): Promise<SyncState | null>;
  set(state: SyncState): Promise<void>;
}

export type SyncStatus = SyncState & { sending: boolean; lastError: string | null };

const EMPTY: SyncState = { familyId: null, dirty: [], lastSyncedAt: null };

/** Parents before children: a member must exist before an answer points to it. */
const rank = (k: SyncKey) =>
  k === 'family' ? 0 : k === 'settings' || k === 'meta' || k === 'onboarded' ? 1 : k.startsWith('entry:') ? 2 : 3;

export function allKeys(data: AppData): SyncKey[] {
  return [
    'family',
    'settings',
    'meta',
    'onboarded',
    ...data.entries.map((e) => `entry:${e.id}`),
    ...[...new Set(data.highlights.map((h) => h.date))].map((d) => `highlights:${d}`),
  ];
}

export function createSyncedRepository(opts: {
  local: SameDayRepository;
  /** The cloud repository, or null while nobody is signed in. */
  cloud: () => SameDayRepository | null;
  store: SyncStateStore;
  now?: () => string;
}) {
  const { local, store } = opts;
  const now = opts.now ?? (() => new Date().toISOString());
  let state: SyncState | null = null;
  let sending: Promise<void> | null = null;
  let lastError: string | null = null;
  const listeners = new Set<() => void>();
  let snapshot: SyncStatus = { ...EMPTY, sending: false, lastError: null };

  const emit = () => {
    snapshot = { ...(state ?? EMPTY), sending: sending !== null, lastError };
    listeners.forEach((l) => l());
  };

  async function current(): Promise<SyncState> {
    state ??= { ...EMPTY, ...((await store.get().catch(() => null)) ?? {}) };
    return state;
  }

  async function save(next: SyncState) {
    state = next;
    await store.set(next);
    emit();
  }

  async function mark(keys: SyncKey[]) {
    const st = await current();
    if (!st.familyId) return;
    await save({ ...st, dirty: [...new Set([...st.dirty, ...keys])] });
    void flush();
  }

  async function push(key: SyncKey, data: AppData, cloud: SameDayRepository, familyId: string) {
    if (key === 'family') return cloud.saveFamily(data.family!);
    if (key === 'settings') return cloud.saveSettings(familyId, data.settings);
    if (key === 'meta') return cloud.saveMeta(familyId, { specialDays: data.specialDays, questionOverrides: data.questionOverrides });
    if (key === 'onboarded') return cloud.setOnboarded(data.onboarded);
    if (key.startsWith('entry:')) {
      const entry = data.entries.find((e) => e.id === key.slice(6));
      return entry ? cloud.saveEntry(familyId, entry) : undefined;
    }
    if (key.startsWith('highlights:')) {
      const date = key.slice(11);
      return cloud.saveHighlights(familyId, date, data.highlights.filter((h) => h.date === date));
    }
  }

  /** Send everything that is marked. Safe to call often; runs one at a time. */
  function flush(): Promise<void> {
    if (sending) return sending.then(() => (state?.dirty.length ? flush() : undefined));
    sending = (async () => {
      const st = await current();
      const cloud = opts.cloud();
      if (!st.familyId || !st.dirty.length || !cloud) return;
      const data = await local.load();
      if (!data?.family || data.family.id !== st.familyId) return;
      for (const key of [...st.dirty].sort((a, b) => rank(a) - rank(b))) {
        await push(key, data, cloud, st.familyId);
        const latest = await current();
        await save({ ...latest, dirty: latest.dirty.filter((k) => k !== key) });
      }
      const done = await current();
      if (!done.dirty.length) await save({ ...done, lastSyncedAt: now() });
      lastError = null;
    })()
      .catch((err: unknown) => {
        // Offline or refused: the marks stay and are sent on a later flush.
        lastError = err instanceof Error ? err.message : String(err);
      })
      .finally(() => {
        sending = null;
        emit();
      });
    emit();
    return sending;
  }

  const repo: SameDayRepository = {
    kind: 'local',
    load: () => local.load(),
    async replaceAll(data) {
      await local.replaceAll(data);
      const st = await current();
      if (!st.familyId) return;
      // Same family (e.g. an upgrade of stored data): send it all again.
      // Another family (new start, example family): stop sending.
      if (data.family?.id === st.familyId) await mark(allKeys(data));
      else await save({ ...EMPTY });
    },
    async saveFamily(family) {
      await local.saveFamily(family);
      await mark(['family']);
    },
    async saveSettings(familyId, settings) {
      await local.saveSettings(familyId, settings);
      await mark(['settings']);
    },
    async saveEntry(familyId, entry) {
      await local.saveEntry(familyId, entry);
      await mark([`entry:${entry.id}`]);
    },
    async saveHighlights(familyId, date, highlights) {
      await local.saveHighlights(familyId, date, highlights);
      await mark([`highlights:${date}`]);
    },
    async saveMeta(familyId, meta) {
      await local.saveMeta(familyId, meta);
      await mark(['meta']);
    },
    async setOnboarded(onboarded) {
      await local.setOnboarded(onboarded);
      await mark(['onboarded']);
    },
    async clear() {
      await local.clear();
      await save({ ...EMPTY });
    },
  };

  return {
    repo,
    sync: {
      flush,
      /** Link this device to a cloud family (after upload or restore). */
      async link(familyId: string) {
        await save({ familyId, dirty: [], lastSyncedAt: now() });
      },
      /** Stop sending (sign-out, account deleted). Local data is kept. */
      async unlink() {
        await save({ ...EMPTY });
      },
      async status(): Promise<SyncStatus> {
        await current();
        emit();
        return snapshot;
      },
      getSnapshot: () => snapshot,
      subscribe(listener: () => void) {
        listeners.add(listener);
        return () => listeners.delete(listener);
      },
    },
  };
}

export type CloudSync = ReturnType<typeof createSyncedRepository>['sync'];
