import { useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { AppText, Button, Chip, Icon, IconButton, NO_WEB_OUTLINE, PressableScale } from '@/components/ui';
import { alternativeQuestion, questionForDay, questionText } from '@/domain/questionEngine';
import type { Entry, FamilyMember } from '@/domain/types';
import { guestAsMember, isGuest } from '@/domain/family';
import { useApp } from '@/state/AppProvider';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { addDays, formatDate, todayISO } from '@/utils/date';
import { ageLabel, ageStamp, answerStamp } from '@/domain/age';
import { createId } from '@/utils/random';
import { goBack } from '@/utils/navigation';
import { useMomentsGate } from '@/state/useMomentsGate';

/** How far back a forgotten evening can be added. */
const FORGOTTEN_DAYS = 30;

/**
 * Change earlier answers and highlights, or add a forgotten evening.
 *
 * - The age at the time of the evening is kept: editing never changes it.
 * - Nothing is overwritten by accident: an existing evening is only edited
 *   here, a forgotten one can only be added on a day without an evening.
 * - Answers stay exactly as written, in their own language.
 */
function MemoryEditScreenContent() {
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ date?: string; focus?: string }>();
  const { data, t, locale, dateLocale, actions } = useApp();
  const family = data.family;
  const today = todayISO();

  // Days without an evening, for "add a forgotten evening".
  const freeDays = useMemo(() => {
    const taken = new Set(data.entries.map((e) => e.date));
    const out: string[] = [];
    for (let i = 1; i <= FORGOTTEN_DAYS; i++) {
      const d = addDays(today, -i);
      if (!taken.has(d)) out.push(d);
    }
    return out;
  }, [data.entries, today]);

  const [date, setDate] = useState<string | null>(params.date ?? null);
  const entry = date ? data.entries.find((e) => e.date === date) : undefined;

  // The question: the evening's own, or the one SameDay suggested for that day.
  const [tried, setTried] = useState<string[]>([]);
  const suggested = useMemo(() => {
    if (!date || entry) return null;
    if (tried.length > 0) return alternativeQuestion(date, family, data.settings, data.entries, tried);
    return questionForDay(date, family, data.settings, data.entries, { specialDays: data.specialDays }).question;
  }, [date, entry, tried, family, data.settings, data.entries, data.specialDays]);
  const questionId = entry?.questionId ?? suggested?.id ?? null;

  // Everyone who was at the table then, plus members who already answered (also archived ones).
  const members: FamilyMember[] = useMemo(() => {
    const all = family?.members ?? [];
    const inFamily = all.filter(
      (m) =>
        !m.archived ||
        entry?.answers.some((a) => a.memberId === m.id && a.answer) ||
        data.highlights.some((h) => h.date === date && h.memberId === m.id),
    );
    // That evening's visitors come last; they can be edited but get no highlight.
    return [...inFamily, ...(entry?.guests ?? []).map(guestAsMember)];
  }, [family, entry, data.highlights, date]);

  const initialAnswers = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, entry?.answers.find((a) => a.memberId === m.id)?.answer ?? ''])),
    [members, entry],
  );
  const initialHighlights = useMemo(
    () =>
      Object.fromEntries(
        (family?.members ?? []).map((m) => [m.id, data.highlights.find((h) => h.date === date && h.memberId === m.id)?.text ?? '']),
      ),
    [family, data.highlights, date],
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [highlights, setHighlights] = useState<Record<string, string>>({});
  const answerOf = (id: string) => answers[id] ?? initialAnswers[id] ?? '';
  const highlightOf = (id: string) => highlights[id] ?? initialHighlights[id] ?? '';

  if (!family) return null;

  const save = () => {
    if (!date || !questionId) return;
    const changedAnswers = members.filter((m) => answerOf(m.id).trim() !== (initialAnswers[m.id] ?? '').trim());
    if (entry) {
      for (const m of changedAnswers) actions.setAnswer(entry.id, m.id, answerOf(m.id));
    } else {
      const written = members.filter((m) => answerOf(m.id).trim());
      if (written.length > 0) {
        const created: Entry = {
          id: createId(),
          date,
          questionId,
          locale,
          speakingOrder: written.map((m) => m.id),
          answers: written.map((m) => ({ memberId: m.id, ...answerStamp(m, date), answer: answerOf(m.id).trim() })),
        };
        actions.addEntry(created);
      }
    }
    const highlightChanged = (family.members ?? []).some(
      (m) => highlightOf(m.id).trim() !== (initialHighlights[m.id] ?? '').trim(),
    );
    if (highlightChanged) {
      actions.saveHighlights(date, Object.fromEntries(family.members.map((m) => [m.id, highlightOf(m.id)])));
    }
    goBack();
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding" keyboardVerticalOffset={-insets.bottom}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AppText variant="heading" style={{ flex: 1 }}>
            {entry || params.date ? t('memoryEdit.title') : t('memoryEdit.addTitle')}
          </AppText>
          <IconButton icon="close" label={t('common.cancel')} onPress={() => goBack()} />
        </View>

        {!params.date ? (
          <FadeIn index={0} style={{ gap: spacing.xs }}>
            <AppText color={colors.inkSoft}>{t('memoryEdit.pickDay')}</AppText>
            {freeDays.length === 0 ? (
              <AppText variant="caption" color={colors.inkMuted}>
                {t('memoryEdit.noFreeDays')}
              </AppText>
            ) : (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
                {freeDays.map((d) => (
                  <Chip
                    key={d}
                    label={formatDate(d, dateLocale, { weekday: 'short', day: 'numeric', month: 'short' })}
                    selected={date === d}
                    onPress={() => {
                      setDate(d);
                      setTried([]);
                    }}
                  />
                ))}
              </ScrollView>
            )}
          </FadeIn>
        ) : (
          <AppText variant="caption" color={colors.inkMuted}>
            {formatDate(params.date, dateLocale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
          </AppText>
        )}

        {date && questionId ? (
          <>
            <FadeIn index={1} style={{ gap: spacing.xs }}>
              <AppText variant="overline" color={colors.terracotta}>
                {t('today.questionLabel')}
              </AppText>
              <AppText variant="question">{questionText(questionId, locale)}</AppText>
              {!entry ? (
                <PressableScale
                  onPress={() => setTried((x) => [...x, questionId])}
                  style={styles.other}
                  accessibilityRole="button"
                  accessibilityLabel={t('today.otherQuestion')}
                >
                  <Icon name="shuffle" size={16} color={colors.inkSoft} />
                  <AppText variant="label" color={colors.inkSoft}>
                    {t('today.otherQuestion')}
                  </AppText>
                </PressableScale>
              ) : null}
              <AppText variant="caption" color={colors.inkMuted}>
                {t('memoryEdit.ageKept')}
              </AppText>
            </FadeIn>

            {members.map((m, i) => (
              <FadeIn key={m.id} index={i + 2} style={{ gap: spacing.xs }}>
                <View style={styles.memberRow}>
                  <Avatar member={m} size={32} />
                  <AppText variant="bodyStrong" style={{ flex: 1 }}>
                    {m.firstName}
                  </AppText>
                  <AppText variant="caption" color={colors.inkFaint}>
                    {(() => {
                      if (isGuest(entry, m.id)) return t('answer.guest');
                      const a = entry?.answers.find((x) => x.memberId === m.id);
                      const s = a ? { age: a.ageAtAnswer, group: a.groupAtAnswer } : ageStamp(m, date);
                      return ageLabel(t, s.age, s.group);
                    })()}
                  </AppText>
                </View>
                <TextInput
                  importantForAutofill="no"
                  value={answerOf(m.id)}
                  autoFocus={params.focus === m.id}
                  onChangeText={(v) => setAnswers((x) => ({ ...x, [m.id]: v }))}
                  placeholder={t('answer.answerPlaceholder', { name: m.firstName })}
                  placeholderTextColor={colors.inkFaint}
                  selectionColor={colors.terracotta}
                  accessibilityLabel={t('memoryEdit.answerOf', { name: m.firstName })}
                  multiline
                  scrollEnabled
                  maxLength={1000}
                  style={[styles.input, NO_WEB_OUTLINE]}
                />
                {isGuest(entry, m.id) ? null : (
                  <TextInput
                    importantForAutofill="no"
                    value={highlightOf(m.id)}
                    onChangeText={(v) => setHighlights((x) => ({ ...x, [m.id]: v }))}
                    placeholder={t('memoryEdit.highlightOf', { name: m.firstName })}
                    placeholderTextColor={colors.inkFaint}
                    selectionColor={colors.sage}
                    accessibilityLabel={t('memoryEdit.highlightOf', { name: m.firstName })}
                    multiline
                    scrollEnabled
                    maxLength={500}
                    style={[styles.input, styles.highlightInput, NO_WEB_OUTLINE]}
                  />
                )}
              </FadeIn>
            ))}
            <AppText variant="caption" color={colors.inkMuted}>
              {t('memoryEdit.emptyHint')}
            </AppText>
          </>
        ) : null}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Button label={t('common.save')} icon="check" onPress={save} disabled={!date || !questionId} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  other: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 4 },
  input: {
    height: 84,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  highlightInput: { height: 64, backgroundColor: colors.surfaceMuted, borderStyle: 'dashed' },
  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, backgroundColor: colors.background },
});

/** Needs the free beta or a subscription; otherwise the subscription screen opens. */
export default function MemoryEditScreen() {
  const gate = useMomentsGate();
  return gate ?? <MemoryEditScreenContent />;
}
