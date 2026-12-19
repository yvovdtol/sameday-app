import type { SupabaseClient } from '@supabase/supabase-js';
import type { AppData, Entry, Family, Highlight, Settings, SpecialDay } from '@/domain/types';
import type { SameDayRepository } from './types';

/**
 * Supabase implementation of the repository (prepared, not yet active).
 * Table and column names match supabase/migrations (0001_init, 0002_avatars_i18n, 0003_highlights). Row Level
 * Security guarantees a signed-in parent can only reach their own family.
 */
export function createSupabaseRepository(supabase: SupabaseClient): SameDayRepository {
  async function familyIdForUser(): Promise<string | null> {
    const { data, error } = await supabase.from('family_guardians').select('family_id').limit(1).maybeSingle();
    if (error) throw error;
    return data?.family_id ?? null;
  }

  return {
    kind: 'supabase',

    async load(): Promise<AppData | null> {
      const familyId = await familyIdForUser();
      if (!familyId) return null;
      const [
        { data: fam, error: e1 },
        { data: members, error: e2 },
        { data: entries, error: e3 },
        { data: highlights, error: e4 },
      ] = await Promise.all([
          supabase.from('families').select('id, name, created_at, settings, onboarded, meta').eq('id', familyId).single(),
          supabase.from('members').select('id, first_name, birth_date, avatar, avatar_tone, role, archived').eq('family_id', familyId),
          supabase
            .from('entries')
            .select(
              // Two foreign keys link answers to entries since 0006: name the plain one, or PostgREST cannot choose.
              'id, date, question_id, locale, speaking_order, absent, feedback, answers!answers_entry_id_fkey(member_id, age_at_answer, answer, favorite)',
            )
            .eq('family_id', familyId),
          supabase
            .from('highlights')
            .select('date, member_id, text, age_at_highlight, locale, favorite')
            .eq('family_id', familyId),
        ]);
      if (e1 || e2 || e3 || e4) throw e1 ?? e2 ?? e3 ?? e4;
      const meta = (fam.meta ?? {}) as { specialDays?: AppData['specialDays']; questionOverrides?: AppData['questionOverrides'] };
      return {
        specialDays: meta.specialDays ?? [],
        questionOverrides: meta.questionOverrides ?? {},
        onboarded: fam.onboarded,
        settings: fam.settings as Settings,
        family: {
          id: fam.id,
          name: fam.name,
          createdAt: fam.created_at,
          members: (members ?? []).map((m) => ({
            id: m.id,
            firstName: m.first_name,
            birthDate: m.birth_date,
            avatar: m.avatar,
            ...(m.avatar_tone ? { avatarTone: m.avatar_tone } : null),
            role: m.role,
            ...(m.archived ? { archived: true } : null),
          })),
        },
        entries: (entries ?? []).map((e) => ({
          id: e.id,
          date: e.date,
          questionId: e.question_id,
          ...(e.locale ? { locale: e.locale } : null),
          speakingOrder: e.speaking_order,
          ...(e.absent?.length ? { absent: e.absent } : null),
          ...(e.feedback ? { feedback: e.feedback } : null),
          answers: (e.answers ?? []).map((a) => ({
            memberId: a.member_id,
            ageAtAnswer: a.age_at_answer,
            answer: a.answer ?? undefined,
            ...(a.favorite ? { favorite: true } : null),
          })),
        })),
        highlights: (highlights ?? []).map((h) => ({
          date: h.date,
          memberId: h.member_id,
          text: h.text,
          ...(h.age_at_highlight != null ? { ageAtHighlight: h.age_at_highlight } : null),
          ...(h.locale ? { locale: h.locale } : null),
          ...(h.favorite ? { favorite: true } : null),
        })),
      };
    },

    async replaceAll(data: AppData) {
      if (!data.family) return;
      const { error } = await supabase.rpc('create_family', {
        p_family_id: data.family.id,
        p_name: data.family.name,
        p_settings: data.settings,
      });
      if (error) throw error;
      await this.saveFamily(data.family);
      await Promise.all(data.entries.map((e) => this.saveEntry(data.family!.id, e)));
      const days = [...new Set(data.highlights.map((h) => h.date))];
      await Promise.all(
        days.map((d) => this.saveHighlights(data.family!.id, d, data.highlights.filter((h) => h.date === d))),
      );
      await this.saveMeta(data.family.id, { specialDays: data.specialDays, questionOverrides: data.questionOverrides });
      await this.setOnboarded(data.onboarded);
    },

    async saveFamily(family: Family) {
      const { error: e1 } = await supabase.from('families').update({ name: family.name }).eq('id', family.id);
      if (e1) throw e1;
      const rows = family.members.map((m) => ({
        id: m.id,
        family_id: family.id,
        first_name: m.firstName,
        birth_date: m.birthDate,
        avatar: m.avatar,
        avatar_tone: m.avatarTone ?? null,
        role: m.role,
        archived: !!m.archived,
      }));
      const { error: e2 } = await supabase.from('members').upsert(rows);
      if (e2) throw e2;
      const keep = family.members.map((m) => m.id);
      const del = supabase.from('members').delete().eq('family_id', family.id);
      const { error: e3 } = await (keep.length ? del.not('id', 'in', `(${keep.join(',')})`) : del);
      if (e3) throw e3;
    },

    async saveSettings(familyId: string | null, settings: Settings) {
      if (!familyId) return;
      const { error } = await supabase.from('families').update({ settings }).eq('id', familyId);
      if (error) throw error;
    },

    async saveEntry(familyId: string, entry: Entry) {
      const { error: e1 } = await supabase.from('entries').upsert({
        id: entry.id,
        family_id: familyId,
        date: entry.date,
        question_id: entry.questionId,
        locale: entry.locale ?? null,
        speaking_order: entry.speakingOrder,
        absent: entry.absent ?? [],
        feedback: entry.feedback ?? null,
      });
      if (e1) throw e1;
      // Visitors (entry.guests) are not stored in the cloud yet: that needs a new
      // column, and the cloud is off for family data. Their answers stay on the device.
      const guestIds = new Set((entry.guests ?? []).map((g) => g.id));
      const { error: e2 } = await supabase.from('answers').upsert(
        entry.answers.filter((a) => !guestIds.has(a.memberId)).map((a) => ({
          entry_id: entry.id,
          family_id: familyId,
          member_id: a.memberId,
          age_at_answer: a.ageAtAnswer,
          // The old `highlight` column is left untouched: highlights live in their own table.
          answer: a.answer ?? null,
          favorite: !!a.favorite,
        })),
        { onConflict: 'entry_id,member_id' },
      );
      if (e2) throw e2;
    },

    async saveHighlights(familyId: string, date: string, highlights: Highlight[]) {
      const rows = highlights
        .filter((h) => h.text.trim())
        .map((h) => ({
          family_id: familyId,
          member_id: h.memberId,
          date,
          text: h.text,
          age_at_highlight: h.ageAtHighlight ?? null,
          locale: h.locale ?? null,
          favorite: !!h.favorite,
        }));
      if (rows.length) {
        const { error } = await supabase.from('highlights').upsert(rows, { onConflict: 'family_id,member_id,date' });
        if (error) throw error;
      }
      const keep = rows.map((r) => r.member_id);
      const del = supabase.from('highlights').delete().eq('family_id', familyId).eq('date', date);
      const { error } = await (keep.length ? del.not('member_id', 'in', `(${keep.join(',')})`) : del);
      if (error) throw error;
    },

    async saveMeta(familyId: string, meta: { specialDays: SpecialDay[]; questionOverrides: Record<string, string> }) {
      const { error } = await supabase.from('families').update({ meta }).eq('id', familyId);
      if (error) throw error;
    },

    async setOnboarded(onboarded: boolean) {
      const familyId = await familyIdForUser();
      if (!familyId) return;
      const { error } = await supabase.from('families').update({ onboarded }).eq('id', familyId);
      if (error) throw error;
    },

    async clear() {
      await supabase.auth.signOut();
    },
  };
}
