import { router } from 'expo-router';
import { type ComponentRef, memo, useDeferredValue, useMemo, useRef, useState } from 'react';
import { ScrollView, SectionList, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { LogoMark } from '@/components/Logo';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { CATEGORY_ICONS } from '@/components/icons/semantic';
import { AppText, Card, Chip, Icon, NO_WEB_OUTLINE, PressableScale, ScreenScrollContext } from '@/components/ui';
import { CoachMark } from '@/components/CoachMark';
import { useGuide } from '@/state/guide';
import { QUESTIONS_BY_ID } from '@/content/questions';
import {
  buildMemoryDays,
  EMPTY_FILTER,
  filterMemoryDays,
  type MemoryDay,
  type MemoryFilter,
  memoryPeriods,
} from '@/domain/memories';
import { entriesForQuestion, questionText } from '@/domain/questionEngine';
import type { Answer, FamilyMember, Highlight, QuestionCategory } from '@/domain/types';
import { peopleOf } from '@/domain/family';
import { QuestionFeedbackRow } from '@/components/QuestionFeedbackRow';
import { ShareSheet } from '@/components/share/ShareSheet';
import { useApp } from '@/state/AppProvider';
import { fadeIn, fadeOut, useBump } from '@/theme/motion';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { addYears, formatDate, todayISO } from '@/utils/date';
import { ageLabel } from '@/domain/age';

/**
 * 6. Memories – read back years of answers and highlights.
 *
 * Built for long use: the days are indexed once (see domain/memories.ts),
 * searching is deferred while typing, and the list renders lazily.
 */
export default function MemoriesScreen() {
  const insets = useSafeAreaInsets();
  const { data, t, locale, dateLocale } = useApp();
  const members = useMemo(() => data.family?.members ?? [], [data.family]);
  const [filter, setFilter] = useState<MemoryFilter>(EMPTY_FILTER);
  const [query, setQuery] = useState('');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [sharing, setSharing] = useState<string | null>(null);
  const deferredQuery = useDeferredValue(query);

  const days = useMemo(
    () => buildMemoryDays(data.entries, data.highlights, members, locale),
    [data.entries, data.highlights, members, locale],
  );
  const periods = useMemo(() => memoryPeriods(days), [days]);
  const categories = useMemo(() => {
    const set = new Set<QuestionCategory>();
    for (const d of days) if (d.category) set.add(d.category);
    return [...set];
  }, [days]);
  const evenings = useMemo(() => days.filter((d) => d.entry).length, [days]);

  const visible = useMemo(() => filterMemoryDays(days, { ...filter, query: deferredQuery }), [days, filter, deferredQuery]);
  const sections = useMemo(() => {
    const groups = new Map<string, MemoryDay[]>();
    for (const d of visible) {
      const key = d.date.slice(0, 7);
      const list = groups.get(key);
      if (list) list.push(d);
      else groups.set(key, [d]);
    }
    return [...groups.entries()].map(([key, items]) => ({
      title: formatDate(`${key}-01`, dateLocale, { month: 'long', year: 'numeric' }),
      data: items,
    }));
  }, [visible, dateLocale]);

  const set = (patch: Partial<MemoryFilter>) => setFilter((f) => ({ ...f, ...patch }));
  const activeFilters =
    (filter.kind !== 'all' ? 1 : 0) +
    (filter.category ? 1 : 0) +
    (filter.year ? 1 : 0) +
    (filter.favorites ? 1 : 0);
  const searching = !!deferredQuery.trim() || activeFilters > 0 || !!filter.memberId;
  const onThisDay = data.entries.find((e) => e.date === addYears(todayISO(), -1));

  const header = (
    <View style={{ gap: spacing.lg, paddingBottom: spacing.sm }}>
      <FadeIn index={0} style={{ gap: 4 }}>
        <AppText variant="title">{t('memories.title')}</AppText>
        <AppText color={colors.inkMuted}>{t('memories.subtitle', { count: evenings })}</AppText>
      </FadeIn>

      {onThisDay && QUESTIONS_BY_ID[onThisDay.questionId] && !searching ? (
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
                const m = peopleOf(onThisDay, members).find((x) => x.id === a.memberId);
                return m ? <Avatar key={m.id} member={m} size={26} /> : null;
              })}
            </View>
          </Card>
        </FadeIn>
      ) : null}

      {days.length > 0 ? (
        <FadeIn index={2} style={{ gap: spacing.sm }}>
          {/* Search: answers, highlights, questions and names. */}
          <View style={styles.searchRow}>
            <View style={styles.search}>
              <Icon name="search" size={18} color={colors.inkMuted} />
              <TextInput
                importantForAutofill="no"
                value={query}
                onChangeText={setQuery}
                placeholder={t('memories.search')}
                placeholderTextColor={colors.inkFaint}
                selectionColor={colors.terracotta}
                accessibilityLabel={t('memories.search')}
                returnKeyType="search"
                style={[styles.searchInput, NO_WEB_OUTLINE]}
              />
              {query ? (
                <PressableScale onPress={() => setQuery('')} hitSlop={8} accessibilityLabel={t('memories.clearSearch')}>
                  <Icon name="close" size={16} color={colors.inkMuted} />
                </PressableScale>
              ) : null}
            </View>
            <PressableScale
              onPress={() => setFiltersOpen((o) => !o)}
              accessibilityRole="button"
              accessibilityState={{ expanded: filtersOpen }}
              accessibilityLabel={t('memories.filters')}
              style={[styles.filterButton, (filtersOpen || activeFilters > 0) && styles.filterButtonOn]}
            >
              <Icon name="sliders" size={18} color={activeFilters > 0 ? colors.onAccent : colors.inkSoft} />
              {activeFilters > 0 ? (
                <AppText variant="label" color={colors.onAccent}>
                  {activeFilters}
                </AppText>
              ) : null}
            </PressableScale>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
            <Chip label={t('memories.all')} selected={!filter.memberId} onPress={() => set({ memberId: null })} />
            {members.map((m) => (
              <Chip
                key={m.id}
                label={m.firstName}
                selected={filter.memberId === m.id}
                onPress={() => set({ memberId: filter.memberId === m.id ? null : m.id })}
                leading={<Avatar member={m} size={22} />}
              />
            ))}
          </ScrollView>

          {filtersOpen ? (
            <Animated.View entering={fadeIn()} exiting={fadeOut()}>
              <Card tone="muted" style={{ gap: spacing.md }}>
                <FilterRow title={t('memories.filterKind')}>
                  {KINDS.map(([k, label]) => (
                    <Chip key={k} label={t(label)} selected={filter.kind === k} onPress={() => set({ kind: k })} />
                  ))}
                  <Chip
                    label={t('memories.favorites')}
                    selected={filter.favorites}
                    onPress={() => set({ favorites: !filter.favorites })}
                    leading={<SameDayIcon name="heart" size={16} variant={filter.favorites ? 'line' : 'duo'} color={filter.favorites ? colors.onAccent : colors.ink} />}
                  />
                </FilterRow>
                {categories.length > 1 ? (
                  <FilterRow title={t('memories.filterCategory')}>
                    {categories.map((c) => (
                      <Chip
                        key={c}
                        label={t(`categories.${c}`)}
                        selected={filter.category === c}
                        onPress={() => set({ category: filter.category === c ? null : c })}
                      />
                    ))}
                  </FilterRow>
                ) : null}
                <FilterRow title={t('memories.filterPeriod')}>
                  {periods.map((p) => (
                    <Chip
                      key={p.year}
                      label={p.year}
                      selected={filter.year === p.year}
                      onPress={() => set({ year: filter.year === p.year ? null : p.year, month: null })}
                    />
                  ))}
                </FilterRow>
                {filter.year ? (
                  <FilterRow>
                    {periods
                      .find((p) => p.year === filter.year)
                      ?.months.map((m) => (
                        <Chip
                          key={m}
                          label={formatDate(`${filter.year}-${m}-01`, dateLocale, { month: 'short' })}
                          selected={filter.month === m}
                          onPress={() => set({ month: filter.month === m ? null : m })}
                        />
                      ))}
                  </FilterRow>
                ) : null}
                {activeFilters > 0 ? (
                  <PressableScale onPress={() => setFilter({ ...EMPTY_FILTER, memberId: filter.memberId })} style={styles.clear}>
                    <AppText variant="label" color={colors.terracotta}>
                      {t('memories.clearFilters')}
                    </AppText>
                  </PressableScale>
                ) : null}
              </Card>
            </Animated.View>
          ) : null}

          {searching ? (
            <AppText variant="caption" color={colors.inkMuted} accessibilityLiveRegion="polite">
              {t('memories.found', { count: visible.length })}
            </AppText>
          ) : null}
        </FadeIn>
      ) : null}
    </View>
  );

  const footer = (
    <PressableScale
      onPress={() => router.push('/memory-edit')}
      style={styles.addForgotten}
      accessibilityRole="button"
      accessibilityLabel={t('memories.addForgotten')}
    >
      <Icon name="plus" size={16} color={colors.inkSoft} />
      <AppText variant="label" color={colors.inkSoft}>
        {t('memories.addForgotten')}
      </AppText>
    </PressableScale>
  );

  // Explanation on the first visit with a memory: the first card is lit up.
  const firstRef = useRef<ComponentRef<typeof View>>(null);
  const guide = useGuide();
  const listRef = useRef<SectionList<MemoryDay>>(null);
  const listOffset = useRef(0);
  const scroller = useMemo(
    () => ({
      scrollBy: (dy: number) =>
        listRef.current?.getScrollResponder()?.scrollTo({ y: Math.max(0, listOffset.current + dy), animated: true }),
    }),
    [],
  );
  const firstDate = sections[0]?.data[0]?.date;
  const explainMemories = !!firstDate && !query && evenings > 0;
  const explainFirst = explainMemories && guide.shows('memories');

  return (
    <ScreenScrollContext.Provider value={scroller}>
      <SectionList
        ref={listRef}
        onScroll={(e) => {
          listOffset.current = e.nativeEvent.contentOffset.y;
        }}
        scrollEventThrottle={32}
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{
          paddingTop: insets.top + spacing.md,
          paddingHorizontal: spacing.xl,
          // While the first card is being explained, leave room to scroll it up, so the bubble fits below it.
          paddingBottom: spacing.xxl + (explainFirst ? 480 : 0),
        }}
        sections={sections}
        keyExtractor={(d) => d.date}
        ListHeaderComponent={header}
        ListFooterComponent={data.family ? footer : undefined}
        stickySectionHeadersEnabled={false}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        initialNumToRender={6}
        maxToRenderPerBatch={8}
        windowSize={9}
        renderSectionHeader={({ section }) => (
          <AppText variant="overline" color={colors.inkMuted} style={styles.sectionHeader}>
            {section.title}
          </AppText>
        )}
        ItemSeparatorComponent={Separator}
        ListEmptyComponent={
          <View style={styles.empty}>
            <LogoMark size={72} />
            <AppText color={colors.inkMuted} align="center">
              {days.length === 0 ? t('memories.empty') : t('memories.noResults')}
            </AppText>
          </View>
        }
        renderItem={({ item }) => (
          <View ref={item.date === firstDate ? firstRef : undefined} collapsable={false}>
            <MemoryCard
              day={item}
              members={members}
              timesAsked={item.entry ? entriesForQuestion(item.entry.questionId, data.entries).length : 0}
              onShare={setSharing}
            />
          </View>
        )}
      />
      <ShareSheet questionId={sharing} onClose={() => setSharing(null)} />
      <CoachMark
        step="memories"
        target={firstRef}
        active={explainMemories}
        title={t('guide.memoriesTitle')}
        body={t('guide.memoriesBody')}
      />
    </ScreenScrollContext.Provider>
  );
}

const KINDS = [
  ['all', 'memories.kindAll'],
  ['answers', 'memories.kindAnswers'],
  ['highlights', 'memories.kindHighlights'],
] as const;

const Separator = () => <View style={{ height: spacing.md }} />;

function FilterRow({ title, children }: { title?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: spacing.xs }}>
      {title ? (
        <AppText variant="overline" color={colors.inkMuted}>
          {title}
        </AppText>
      ) : null}
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

/** A small heart: tap to keep an answer or highlight as a favourite. */
function HeartButton({ on, onPress, name }: { on: boolean; onPress: () => void; name: string }) {
  const { t } = useApp();
  const bump = useBump(on);
  return (
    <PressableScale
      onPress={onPress}
      hitSlop={8}
      style={styles.heart}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      accessibilityLabel={on ? t('memories.unfavorite', { name }) : t('memories.favorite', { name })}
    >
      <Animated.View style={bump}>
        {on ? (
          <SameDayIcon name="heart" size={18} variant="duo" tone="rose" />
        ) : (
          <SameDayIcon name="heart" size={18} color={colors.inkFaint} />
        )}
      </Animated.View>
    </PressableScale>
  );
}

const MemoryCard = memo(function MemoryCard({
  day,
  members,
  timesAsked,
  onShare,
}: {
  day: MemoryDay;
  members: FamilyMember[];
  timesAsked: number;
  onShare: (questionId: string) => void;
}) {
  const { t, dateLocale, actions } = useApp();
  const q = day.entry ? QUESTIONS_BY_ID[day.entry.questionId] : undefined;
  const answers = day.shownAnswers ?? [];
  const highlights = day.shownHighlights ?? [];
  const hasAnswers = answers.length > 0;

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={styles.rowBetween}>
        <AppText variant="caption" color={colors.inkMuted}>
          {formatDate(day.date, dateLocale, { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' })}
        </AppText>
        <View style={styles.cardActions}>
          {q && hasAnswers ? (
            <View style={styles.category}>
              <SameDayIcon name={CATEGORY_ICONS[q.category]} size={18} variant="duo" />
              <AppText variant="caption" color={colors.inkMuted}>
                {t(`categories.${q.category}`)}
              </AppText>
            </View>
          ) : null}
          <PressableScale
            onPress={() => router.push({ pathname: '/memory-edit', params: { date: day.date } })}
            hitSlop={6}
            style={styles.iconSmall}
            accessibilityRole="button"
            accessibilityLabel={t('memories.edit')}
          >
            <Icon name="edit" size={16} color={colors.inkFaint} />
          </PressableScale>
        </View>
      </View>

      {day.entry && hasAnswers ? (
        <EveningAnswers day={day} answers={answers} members={members} timesAsked={timesAsked} onShare={onShare} />
      ) : null}

      {highlights.length > 0 ? (
        <View style={[styles.highlights, hasAnswers && styles.highlightsAfter]}>
          <View style={styles.highlightsTitle}>
            <SameDayIcon name="candleTable" size={14} variant="duo" />
            <AppText variant="overline" color={colors.sage}>
              {t('memories.highlights')}
            </AppText>
          </View>
          {highlights.map((h: Highlight) => {
            const m = members.find((x) => x.id === h.memberId);
            if (!m) return null;
            return (
              <View key={h.memberId} style={styles.highlightRow}>
                <Avatar member={m} size={24} />
                <AppText variant="body" color={colors.inkSoft} style={{ flex: 1 }}>
                  <AppText variant="label">{m.firstName} </AppText>
                  {h.text}
                </AppText>
                <HeartButton
                  on={!!h.favorite}
                  name={m.firstName}
                  onPress={() => actions.toggleFavorite({ date: h.date, memberId: h.memberId })}
                />
              </View>
            );
          })}
        </View>
      ) : null}
    </Card>
  );
});

function EveningAnswers({
  day,
  answers,
  members,
  timesAsked,
  onShare,
}: {
  day: MemoryDay;
  answers: Answer[];
  members: FamilyMember[];
  timesAsked: number;
  onShare: (questionId: string) => void;
}) {
  const { t, locale, actions } = useApp();
  const entry = day.entry!;
  // Saved answers are never translated: mark evenings written in another language.
  const writtenIn = entry.locale && entry.locale !== locale ? t('memories.writtenIn', { language: t(`languages.${entry.locale}`) }) : null;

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
          const m = peopleOf(entry, members).find((x) => x.id === a.memberId);
          if (!m) return null;
          return (
            <View key={a.memberId} style={styles.answerRow}>
              <Avatar member={m} size={32} />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="label">
                  {m.firstName}{' '}
                  <AppText variant="caption" color={colors.inkFaint}>
                    {ageLabel(t, a.ageAtAnswer, a.groupAtAnswer)}
                  </AppText>
                </AppText>
                {a.answer ? <AppText variant="quote">“{a.answer}”</AppText> : null}
              </View>
              <HeartButton
                on={!!a.favorite}
                name={m.firstName}
                onPress={() => actions.toggleFavorite({ entryId: entry.id, memberId: a.memberId })}
              />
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
            style={styles.iconSmall}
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
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionHeader: { marginTop: spacing.lg, marginBottom: spacing.sm },
  answerRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  heart: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center', marginTop: -4 },
  highlights: { gap: spacing.sm },
  highlightsAfter: { borderTopWidth: 1, borderTopColor: colors.line, paddingTop: spacing.md },
  highlightsTitle: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  highlightRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  eveningFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm, flexWrap: 'wrap' },
  eveningActions: { flexDirection: 'row', alignItems: 'center', gap: 2, marginLeft: 'auto' },
  iconSmall: { width: 30, height: 30, alignItems: 'center', justifyContent: 'center' },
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
  searchRow: { flexDirection: 'row', gap: spacing.xs, alignItems: 'center' },
  search: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    height: 46,
    paddingHorizontal: spacing.md,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  searchInput: { flex: 1, fontFamily: fonts.body, fontSize: 16, color: colors.ink, paddingVertical: 0, },
  filterButton: {
    height: 46,
    minWidth: 46,
    paddingHorizontal: 12,
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  filterButtonOn: { backgroundColor: colors.ink, borderColor: colors.ink },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  clear: { alignSelf: 'flex-start', paddingVertical: 4 },
  addForgotten: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: spacing.xl,
    paddingVertical: spacing.sm,
  },
});
