import type { SupabaseClient } from '@supabase/supabase-js';

/**
 * Parent sign-in with a one-time code by e-mail (no passwords).
 * Children never have an account.
 */
export type AuthProblem = 'invalidEmail' | 'invalidCode' | 'wrongCode' | 'tooMany' | 'offline' | 'unknown';

export type AuthResult = { ok: true } | { ok: false; problem: AuthProblem };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (email: string) => EMAIL.test(email.trim());
/** Codes are 6 digits on staging; accept 6–8 so a later setting change keeps working. */
export const isCode = (code: string) => /^\d{6,8}$/.test(code.trim());

export function authProblem(error: unknown): AuthProblem {
  const e = error as { status?: number; code?: string; message?: string; name?: string } | null;
  if (!e) return 'unknown';
  if (e.status === 429 || e.code === 'over_email_send_rate_limit' || e.code === 'over_request_rate_limit') return 'tooMany';
  if (e.code === 'otp_expired' || e.code === 'otp_disabled' || (e.status === 403 && /token|otp/i.test(e.message ?? ''))) return 'wrongCode';
  if (e.name === 'AuthRetryableFetchError' || e.name === 'TypeError' || /network|fetch/i.test(e.message ?? '')) return 'offline';
  return 'unknown';
}

export function createAuth(client: Pick<SupabaseClient, 'auth' | 'rpc'>) {
  return {
    async requestCode(email: string): Promise<AuthResult> {
      if (!isEmail(email)) return { ok: false, problem: 'invalidEmail' };
      try {
        const { error } = await client.auth.signInWithOtp({
          email: email.trim().toLowerCase(),
          options: { shouldCreateUser: true },
        });
        return error ? { ok: false, problem: authProblem(error) } : { ok: true };
      } catch (error) {
        return { ok: false, problem: authProblem(error) };
      }
    },

    async verifyCode(email: string, code: string): Promise<AuthResult> {
      if (!isCode(code)) return { ok: false, problem: 'invalidCode' };
      try {
        const { error } = await client.auth.verifyOtp({ email: email.trim().toLowerCase(), token: code.trim(), type: 'email' });
        return error ? { ok: false, problem: authProblem(error) } : { ok: true };
      } catch (error) {
        return { ok: false, problem: authProblem(error) };
      }
    },

    async currentEmail(): Promise<string | null> {
      const { data } = await client.auth.getSession();
      return data.session?.user.email ?? null;
    },

    onChange(listener: (email: string | null) => void): () => void {
      const { data } = client.auth.onAuthStateChange((_event, session) => listener(session?.user.email ?? null));
      return () => data.subscription.unsubscribe();
    },

    async signOut(): Promise<void> {
      // Local sign-out always works, also offline.
      await client.auth.signOut({ scope: 'local' });
    },

    /** Erases the account and the cloud family (supabase/migrations/0006). */
    async deleteAccount(): Promise<AuthResult> {
      try {
        const { error } = await client.rpc('delete_my_account');
        if (error) return { ok: false, problem: authProblem(error) };
        await client.auth.signOut({ scope: 'local' });
        return { ok: true };
      } catch (error) {
        return { ok: false, problem: authProblem(error) };
      }
    },
  };
}

export type CloudAuth = ReturnType<typeof createAuth>;
