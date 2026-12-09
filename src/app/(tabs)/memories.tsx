import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { ScrollView, SectionList, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { TableScene } from '@/components/icons/Doodles';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { CATEGORY_ICONS } from '@/components/icons/semantic';
import { AppText, Card, Chip, Icon, PressableScale } from '@/components/ui';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { entriesForQuestion, questionText } from '@/domain/questionEngine';
import type { Entry, FamilyMember, Highlight } from '@/domain/types';
import { QuestionFeedbackRow } from '@/components/QuestionFeedbackRow';
import { ShareSheet } from '@/components/share/ShareSheet';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing } from '@/theme/tokens';
import { addYears, formatDate, todayISO } from '@/utils/date';

/** One day in the memories: the evening's answers and/or the highlights of that day. */
interface Day {
  date: string;
  entry?: Entry;
  highlights: Highlight[];
}

/** 6. Memories – read back earlier answers and highlights. */
export default function MemoriesScreen() {
  const insets = useSafeAreaInsets();
  const { data, t, locale, dateLocale } = useApp();
  const members = data.family?.members ?? [];
  const [filter, setFilter] = useState<string | null>(null);
  const [sharing, setSharing] = useState<string | null>(null);

  const sorted = useMemo(
    () =>
      [...data.entries]
        .filter((e) => e.answers.some((a) => a.answer))
        .sort((a, b) => (a.date < b.date ? 1 : -1)),
    [data.entries],
  );

  const days = useMemo(() => {
    const byDate = new Map<string, Day>();
    const day = (date: string) => {
      const d = byDate.get(date) ?? { date, highlights: [] };
      byDate.set(date, d);
      return d;
    };
    for (const e of sorted) day(e.date).entry = e;
    for (const h of data.highlights) day(h.date).highlights.push(h);
    return [...byDate.values()].sort((a, b) => (a.date < b.date ? 1 : -1));
  }, [sorted, data.highlights]);

  const sections = useMemo(() => {
    const visible = filter
      ? days.filter(
          (d) =>
            d.entry?.answers.some((a) => a.memberId === filter && a.answer) ||
            d.highlights.some((h) => h.memberId === filter),
        )
      : days;
    const groups = new Map<string, Day[]>();
    for (const d of visible) {
      const key = d.date.slice(0, 7);
      groups.set(key, [...(groups.get(key) ?? []), d]);
    }
    return [...groups.entries()].map(([key, items]) => ({
      title: formatDate(`${key}-01`, dateLocale, { month: 'long', year: 'numeric' }),
      data: items,
    }));
  }, [days, filter, dateLocale]);

  const onThisDay = data.entries.find((e) => e.date === addYears(todayISO(), -1));

  const header = (
    <View style={{ gap: spacing.lg, paddingBottom: spacing.sm }}>
      <FadeIn index={0} style={{ gap: 4 }}>
        <AppText variant="title">{t('memories.title')}</AppText>
        <AppText color={colors.inkMuted}>{t('memories.subtitle', { count: sorted.length })}</AppText>
      </FadeIn>

      {onThisDay && QUESTIONS_BY_ID[onThisDay.questionId] ? (
        <FadeIn index={1}>
          <Card
            tone="ink"
            onPress={() => router.push({ pathname: '/compare', params: { questionId: onThisDay.questionId } })}
            accessibilityLabel={t('memories.onThisDay')}
            style={{ gap: spacing.sm }}
          >
            <View style={styles.rowBetween}>
              <AppText variant="overline" color={colors.ochre}>
                {t('memories.onThisDay')} · {formatDate(onThisDay.date, dateLocale, { year: 'numeric' })}
              </AppText>
              <SameDayIcon name="yearLoop" size={26} variant="duo" color={colors.onAccent} />
            </View>
            <AppText variant="caption" color={colors.inkFaint}>
              {t('memories.onThisDayBody')}
            </AppText>
            <AppText variant="heading" color={colors.onAccent}>
              {questionText(QUESTIONS_BY_ID[onThisDay.questionId], locale)}
            </AppText>
            <View style={{ flexDirection: 'row', gap: 4, marginTop: spacing.xs }}>
              {onThisDay.answers.map((a) => {
                const m = members.find((x) => x.id === a.memberId);
                return m ? <Avatar key={m.id} member={m} size={26} /> : null;
              })}
            </View>
          </Card>
        </FadeIn>
      ) : null}

      <FadeIn index={2}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
          <Chip label={t('memories.all')} selected={filter === null} onPress={() => setFilter(null)} />
          {members.map((m) => (
            <Chip
              key={m.id}
              label={m.firstName}
              selected={filter === m.id}
              onPress={() => setFilter(filter === m.id ? null : m.id)}
              leading={<Avatar member={m} size={22} />}
            />
          ))}
        </ScrollView>
      </FadeIn>
    </View>
  );

  return (
    <>
    <SectionList
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{
        paddingTop: insets.top + spacing.md,
        paddingHorizontal: spacing.xl,
        paddingBottom: spacing.xxl,
      }}
      sections={sections}
      keyExtractor={(d) => d.date}
      ListHeaderComponent={header}
      stickySectionHeadersEnabled={false}
      showsVerticalScrollIndicator={false}
      renderSectionHeader={({ section }) => (
        <AppText variant="overline" color={colors.inkMuted} style={styles.sectionHeader}>
          {section.title}
        </AppText>
      )}
      ItemSeparatorComponent={() => <View style={{ height: spacing.md }} />}
      ListEmptyComponent={
        <View style={styles.empty}>
          <TableScene scale={0.9} />
          <AppText color={colors.inkMuted} align="center">
            {t('memories.empty')}
          </AppText>
        </View>
      }
      renderItem={({ item }) => (
        <MemoryCard
          day={item}
          members={members}
          filter={filter}
          timesAsked={item.entry ? entriesForQuestion(item.entry.questionId, data.entries).length : 0}
          onShare={setSharing}
        />
      )}
    />
    <ShareSheet questionId={sharing} onClose={() => setSharing(null)} />
    </>
  );
}

function MemoryCard({
  day,
  members,
  filter,
  timesAsked,
  onShare,
}: {
  day: Day;
  members: FamilyMember[];
  filter: string | null;
  timesAsked: number;
  onShare: (questionId: string) => void;
}) {
  const { t, dateLocale } = useApp();
  const highlights = day.highlights.filter((h) => !filter || h.memberId === filter);
  const q = day.entry ? QUESTIONS_BY_ID[day.entry.questionId] : undefined;
  const hasAnswers = !!day.entry?.answers.some((a) => a.answer && (!filter || a.memberId === filter));

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={styles.rowBetween}>
        <AppText variant="caption" color={colors.inkMuted}>
          {formatDate(day.date, dateLocale, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
        </AppText>
        {q && hasAnswers ? (
          <View style={styles.category}>
            <SameDayIcon name={CATEGORY_ICONS[q.category]} size={18} variant="duo" />
            <AppText variant="caption" color={colors.inkMuted}>
              {t(`categories.${q.category}`)}
            </AppText>
          </View>
        ) : null}
      </View>
      {day.entry && hasAnswers ? (
        <EveningAnswers entry={day.entry} members={members} filter={filter} timesAsked={timesAsked} onShare={onShare} />
      ) : null}
      {highlights.length > 0 ? (
        <View style={[styles.highlights, hasAnswers && styles.highlightsAfter]}>
          <View style={styles.highlightsTitle}>
            <SameDayIcon name="sparkle" size={14} variant="duo" />
            <AppText variant="overline" color={colors.sage}>
              {t('memories.highlights')}
            </AppText>
          </View>
          {highlights.map((h) => {
            const m = members.find((x) => x.id === h.memberId);
            if (!m) return null;
            return (
              <View key={h.memberId} style={styles.highlightRow}>
                <Avatar member={m} size={24} />
                <AppText variant="body" color={colors.inkSoft} style={{ flex: 1 }}>
                  <AppText variant="label">{m.firstName} </AppText>
                  {h.text}
                </AppText>
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
}

function EveningAnswers({
  entry,
  members,
  filter,
  timesAsked,
  onShare,
}: {
  entry: Entry;
  members: FamilyMember[];
  filter: string | null;
  timesAsked: number;
  onShare: (questionId: string) => void;
}) {
  const { t, locale } = useApp();
  // Saved answers are never translated: mark evenings written in another language.
  const writtenIn = entry.locale && entry.locale !== locale ? t('memories.writtenIn', { language: t(`languages.${entry.locale}`) }) : null;
  const answers = entry.answers.filter((a) => a.answer && (!filter || a.memberId === filter));

  return (
    <>
      <AppText variant="heading">{questionText(entry.questionId, locale)}</AppText>
      {writtenIn ? (
        <View style={styles.writtenIn}>
          <SameDayIcon name="globe" size={15} variant="duo" />
          <AppText variant="caption" color={colors.inkMuted}>
            {writtenIn}
          </AppText>
        </View>
      ) : null}

      <View style={{ gap: spacing.md }}>
        {answers.map((a) => {
          const m = members.find((x) => x.id === a.memberId);
          if (!m) return null;
          return (
            <View key={a.memberId} style={styles.answerRow}>
              <Avatar member={m} size={32} />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="label">
                  {m.firstName}{' '}
                  <AppText variant="caption" color={colors.inkFaint}>
                    {t('common.yearsShort', { age: a.ageAtAnswer })}
                  </AppText>
                </AppText>
                {a.answer ? <AppText variant="quote">“{a.answer}”</AppText> : null}
              </View>
            </View>
          );
        })}
      </View>

      <View style={styles.eveningFooter}>
        {timesAsked > 1 ? (
          <PressableScale
            onPress={() => router.push({ pathname: '/compare', params: { questionId: entry.questionId } })}
            style={styles.compareLink}
            accessibilityLabel={t('memories.compare')}
          >
            <Icon name="compare" size={16} color={colors.terracotta} />
            <AppText variant="label" color={colors.terracotta}>
              {t('memories.askedTimes', { count: timesAsked })} · {t('memories.compare')}
            </AppText>
          </PressableScale>
        ) : null}
        <View style={styles.eveningActions}>
          <QuestionFeedbackRow entryId={entry.id} compact />
          <PressableScale
            onPress={() => onShare(entry.questionId)}
            hitSlop={6}
            style={styles.shareSmall}
            accessibilityRole="button"
            accessibilityLabel={t('share.button')}
          >
            <Icon name="share" size={16} color={colors.inkFaint} />
          </PressableScale>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  writtenIn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: -spacing.xs },
  empty: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  category: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionHeader: { marginTop: spacing.lg, marginBottom: spacing.sm },
  answerRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  highlights: { gap: spacing.sm },
  highlightsAfter: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.md },
  highlightsTitle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  highlightRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  eveningFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  eveningActions: { flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 'auto' },
  shareSmall: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
  compareLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: colors.terracottaSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
  },
});
