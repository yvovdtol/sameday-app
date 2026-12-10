import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppData } from '@/domain/types';
import { migrateLocalToCloud, type MigrationResult } from '@/services/cloudMigration';
import type { SameDayRepository } from '@/services/repositories/types';
import { createAuth, type AuthResult } from './auth';
import { createSyncedRepository, type SyncStateStore } from './syncedRepository';

/**
 * Account and cloud copy (beta, staging only). Everything here is optional:
 * without an account the app works exactly as before, on the device only.
 */
export function createCloudService(deps: {
  local: SameDayRepository;
  client: Pick<SupabaseClient, 'auth' | 'rpc'>;
  cloudRepo: SameDayRepository;
  store: SyncStateStore;
  newId: () => string;
  /** Removes a cloud family (owner only, RLS); used to undo a failed upload. */
  discardCloudFamily?: (familyId: string) => Promise<void>;
}) {
  const auth = createAuth(deps.client);
  let signedIn = false;
  const { repo, sync } = createSyncedRepository({
    local: deps.local,
    cloud: () => (signedIn ? deps.cloudRepo : null),
    store: deps.store,
  });

  const setSignedIn = (email: string | null) => {
    signedIn = email !== null;
    if (signedIn) void sync.flush();
  };
  void auth.currentEmail().then(setSignedIn, () => undefined);
  auth.onChange(setSignedIn);

  return {
    /** Repository for the app: local first, cloud copy when linked. */
    repo,
    sync,
    auth: {
      ...auth,
      async verifyCode(email: string, code: string): Promise<AuthResult> {
        const res = await auth.verifyCode(email, code);
        if (res.ok) setSignedIn(email);
        return res;
      },
      /** Sends what is still waiting, then signs out. Local data stays. */
      async signOut() {
        await sync.flush();
        await sync.unlink();
        await auth.signOut();
        signedIn = false;
      },
      async deleteAccount(): Promise<AuthResult> {
        const res = await auth.deleteAccount();
        if (res.ok) {
          await sync.unlink();
          signedIn = false;
        }
        return res;
      },
    },

    /** Does the signed-in account already have a cloud family? */
    async cloudFamily(): Promise<AppData | null> {
      const data = await deps.cloudRepo.load();
      return data?.family ? data : null;
    },

    /**
     * Copy this device's family to the (empty) cloud. The device copy is kept;
     * ids that are not yet UUIDs are renewed on the device as well, so both
     * stay in step. Only reports "done" after reading everything back.
     */
    async upload(): Promise<MigrationResult> {
      const local = await deps.local.load();
      if (!local) return { status: 'nothingToMove' };
      const res = await migrateLocalToCloud(local, deps.cloudRepo, deps.newId);
      if (res.status === 'done') {
        if (Object.keys(res.idMap).length) await deps.local.replaceAll(res.data);
        await sync.link(res.data.family!.id);
      } else if (res.status === 'failed' && deps.discardCloudFamily) {
        // The cloud was empty before this attempt, so any family there now is
        // our own half-finished copy: remove it, so a retry starts clean.
        try {
          const partial = await deps.cloudRepo.load();
          if (partial?.family) await deps.discardCloudFamily(partial.family.id);
        } catch {
          // Left for the next attempt (it then reports cloudNotEmpty).
        }
      }
      return res;
    },

    /** New phone: copy the cloud family to this (empty) device. */
    async restore(): Promise<'done' | 'nothingInCloud' | 'deviceNotEmpty'> {
      const local = await deps.local.load();
      if (local?.family) return 'deviceNotEmpty';
      const cloud = await deps.cloudRepo.load();
      if (!cloud?.family) return 'nothingInCloud';
      await deps.local.replaceAll(cloud);
      await sync.link(cloud.family.id);
      return 'done';
    },
  };
}

export type CloudService = ReturnType<typeof createCloudService>;
