import { type ComponentRef, useEffect, useRef, useState } from 'react';
import { CoachMark } from '@/components/CoachMark';
import { REAL_LOOK_BACK_DAYS } from '@/domain/guide';
import Animated from 'react-native-reanimated';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { HeartTrail, Squiggle } from '@/components/icons/Doodles';
import { DrawOn } from '@/components/DrawOn';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { AppText, Button, Card, Icon, IconButton, PressableScale, Screen } from '@/components/ui';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { entriesForQuestion, questionText } from '@/domain/questionEngine';
import type { Answer, Entry, FamilyMember } from '@/domain/types';
import { peopleOf } from '@/domain/family';
import { ShareSheet } from '@/components/share/ShareSheet';
import { useApp } from '@/state/AppProvider';
import { useToday } from '@/state/useToday';
import { revealSubtitle } from '@/domain/reveal';
import { fadeIn, useFlip, useReducedMotion } from '@/theme/motion';
import { colors, radii, spacing } from '@/theme/tokens';
import { daysBetween, formatDate } from '@/utils/date';
import { childAge } from '@/domain/age';
import { goBack } from '@/utils/navigation';

/** Reveal mode: a calm pause, then one earlier answer at a time. */
const REVEAL_START = 900;
const REVEAL_STEP = 1100;

/** 7. Then and now – answers from now and a year ago side by side. */
export default function CompareScreen() {
  const { questionId, reveal } = useLocalSearchParams<{ questionId: string; reveal?: string }>();
  const revealing = reveal === '1';
  const [sharing, setSharing] = useState<string | null>(null);
  const { data, t, locale, dateLocale } = useApp();
  const guideState = data.settings.guide;
  const lookBackRef = useRef<ComponentRef<typeof View>>(null);
  const today = useToday();
  const family = data.family?.members ?? [];
  const question = QUESTIONS_BY_ID[questionId ?? ''];
  const all = question ? entriesForQuestion(question.id, data.entries) : [];

  // "Now" is tonight when this is tonight's question, otherwise the latest time it was asked.
  const isTonight = question?.id === today.questionId;
  const now: Entry | undefined = isTonight ? all.find((e) => e.date === today.today) : all[0];
  const nowDate = now?.date ?? (isTonight ? today.today : undefined);
  const earlier = all.filter((e) => !nowDate || e.date < nowDate);
  const then = earlier[0];
  const older = earlier.slice(1);
  // The family plus the visitors of these two evenings.
  const members = peopleOf(now, peopleOf(then, family));

  if (!question) {
    return (
      <Screen>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack()} />
      </Screen>
    );
  }

  // Answers are shown exactly as written; say so when they were written in another language.
  const otherLanguage = [now, ...earlier].some((e) => e?.locale && e.locale !== locale);
  const answerFor = (e: Entry | undefined, id: string) => e?.answers.find((a) => a.memberId === id);
  const spokeAt = (e: Entry, id: string) => {
    const i = e.speakingOrder?.indexOf(id) ?? -1;
    return i < 0 ? Number.MAX_SAFE_INTEGER : i;
  };
  const editDay = (date: string, focus?: string) =>
    router.push({ pathname: '/memory-edit', params: focus ? { date, focus } : { date } });
  const rowMembers = members.filter((m) => answerFor(now, m.id) || answerFor(then, m.id) || isTonight);
  // Tonight's family answers first: earlier answers stay hidden until everyone had their turn.
  const hidden = isTonight && !today.complete;

  // The first real look-back (half a year or more between the two evenings):
  // lit up once, addressed to someone who answered both times, a child first.
  const answeredBoth = rowMembers.filter((m) => answerFor(now, m.id)?.answer && answerFor(then, m.id)?.answer);
  const lookBackStar = answeredBoth.find((m) => m.role === 'child') ?? answeredBoth[0];
  const realLookBack =
    !hidden &&
    !!now &&
    !!then &&
    !!lookBackStar &&
    (daysBetween(then.date, now.date) >= REAL_LOOK_BACK_DAYS || guideState?.pending === 'lookBack');

  return (
    <Screen>
      <View style={styles.topBar}>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack()} />
        <AppText variant="label" color={colors.inkMuted}>
          {!then && now && isTonight ? t('compare.tonightTitle') : t('compare.title')}
        </AppText>
        <IconButton icon="share" label={t('share.button')} onPress={() => setSharing(question.id)} tone="clear" />
      </View>
      <ShareSheet questionId={sharing} onClose={() => setSharing(null)} />

      {revealing && then && nowDate ? (
        <FadeIn index={0} style={{ gap: spacing.xs }}>
          <AppText variant="title">{t('reveal.title')}</AppText>
          <AppText color={colors.inkSoft}>{revealSubtitle(t, then.date, nowDate)}</AppText>
        </FadeIn>
      ) : null}

      <FadeIn index={0} style={{ gap: spacing.sm }}>
        <AppText variant="overline" color={colors.terracotta}>
          {t(`categories.${question.category}`)}
        </AppText>
        <AppText variant="question">{questionText(question, locale)}</AppText>
        <Squiggle width={96} />
      </FadeIn>

      {then && hidden ? (
        <FadeIn index={1}>
          <Card tone="muted" style={{ gap: spacing.md }}>
            <AppText color={colors.inkSoft}>{t('today.returning', { date: formatDate(then.date, dateLocale) })}</AppText>
            <Button
              label={today.started ? t('today.continueAnswering') : t('today.start')}
              icon="arrowRight"
              onPress={() => router.push('/answer')}
            />
          </Card>
        </FadeIn>
      ) : then ? (
        <>
          {otherLanguage ? (
            <FadeIn index={1} style={styles.verbatim}>
              <SameDayIcon name="globe" size={18} variant="duo" />
              <AppText variant="caption" color={colors.inkMuted} style={{ flex: 1 }}>
                {t('compare.verbatim')}
              </AppText>
            </FadeIn>
          ) : null}
          <FadeIn index={1} style={styles.columnsHeader}>
            <ColumnLabel title={t('compare.then')} date={formatDate(then.date, dateLocale)} tone="then" />
            <ColumnLabel
              title={t('compare.now')}
              date={nowDate ? formatDate(nowDate, dateLocale) : '—'}
              tone="now"
            />
          </FadeIn>

          {rowMembers.map((m, i) => (
            <FadeIn key={m.id} index={2 + i}>
              <View ref={m.id === lookBackStar?.id ? lookBackRef : undefined} collapsable={false}>
              <CompareRow
                member={m}
                then={answerFor(then, m.id)}
                now={answerFor(now, m.id)}
                nowAge={now ? undefined : childAge(m)}
                revealAfter={revealing ? REVEAL_START + i * REVEAL_STEP : undefined}
              />
              </View>
            </FadeIn>
          ))}
          {/* The first real look-back: a warm, personal moment, once. */}
          {lookBackStar && now && then ? (
            <CoachMark
              step="lookBack"
              target={lookBackRef}
              active={realLookBack}
              celebrate
              delay={(revealing ? REVEAL_START + rowMembers.length * REVEAL_STEP : 0) + 1200}
              title={t('guide.lookBackTitle')}
              body={t(daysBetween(then.date, now.date) >= 300 ? 'guide.lookBackYear' : 'guide.lookBackHalfYear', {
                name: lookBackStar.firstName,
              })}
            />
          ) : null}

          {now && !revealing ? (
            <Pressable onPress={() => editDay(now.date)} hitSlop={8} accessibilityRole="button" style={styles.editLink}>
              <Icon name="edit" size={15} color={colors.inkMuted} />
              <AppText variant="caption" color={colors.inkMuted}>
                {t('memories.edit')}
              </AppText>
            </Pressable>
          ) : null}

          {revealing ? (
            <Animated.View
              entering={fadeIn(REVEAL_START + rowMembers.length * REVEAL_STEP)}
              style={styles.closing}
            >
              <DrawOn width={Math.ceil(120 * 0.6)} delay={REVEAL_START + rowMembers.length * REVEAL_STEP + 200}>
                <HeartTrail scale={0.6} />
              </DrawOn>
              <AppText variant="quote" color={colors.terracotta} align="center">
                Same table. Same question. A little older.
              </AppText>
            </Animated.View>
          ) : null}
        </>
      ) : now && now.answers.some((a) => a.answer) ? (
        <>
          <FadeIn index={1}>
            <Card style={{ gap: spacing.lg }}>
              <View style={styles.onceHeader}>
                <AppText variant="caption" color={colors.inkMuted} style={{ flex: 1 }}>
                  {formatDate(now.date, dateLocale)}
                </AppText>
                <PressableScale
                  onPress={() => editDay(now.date)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={t('memories.edit')}
                >
                  <Icon name="edit" size={16} color={colors.inkFaint} />
                </PressableScale>
              </View>
              {[...members]
                .filter((m) => answerFor(now, m.id)?.answer || !m.archived)
                .sort((a, b) => spokeAt(now, a.id) - spokeAt(now, b.id))
                .map((m) => {
                  const text = answerFor(now, m.id)?.answer;
                  return (
                    <View key={m.id} style={styles.onceRow}>
                      <Avatar member={m} size={36} />
                      <View style={{ flex: 1, gap: 2 }}>
                        <AppText variant="bodyStrong">{m.firstName}</AppText>
                        {text ? (
                          <AppText variant="quote">“{text}”</AppText>
                        ) : (
                          <Pressable
                            onPress={() => editDay(now.date, m.id)}
                            hitSlop={6}
                            accessibilityRole="button"
                            accessibilityLabel={`${m.firstName}: ${t('compare.addNow')}`}
                            style={styles.addNow}
                          >
                            <AppText variant="caption" color={colors.inkMuted}>
                              {t('compare.notAnswered')} ·{' '}
                            </AppText>
                            <AppText variant="caption" color={colors.terracotta}>
                              {t('compare.addNow')}
                            </AppText>
                          </Pressable>
                        )}
                      </View>
                    </View>
                  );
                })}
            </Card>
          </FadeIn>
          <FadeIn index={2}>
            <AppText variant="caption" color={colors.inkMuted} align="center">
              {t('compare.firstTime')}
            </AppText>
          </FadeIn>
        </>
      ) : (
        <FadeIn index={1}>
          <Card tone="muted">
            <AppText color={colors.inkSoft}>{t('compare.notEnough')}</AppText>
          </Card>
        </FadeIn>
      )}

      {older.length > 0 && !hidden ? (
        <View style={{ gap: spacing.md, marginTop: spacing.md }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('compare.older')}
          </AppText>
          {older.map((e) => (
            <Card key={e.id} tone="muted" style={{ gap: spacing.sm }}>
              <AppText variant="caption" color={colors.inkMuted}>
                {formatDate(e.date, dateLocale)}
              </AppText>
              {e.answers
                .filter((a) => a.answer)
                .map((a) => {
                  const m = peopleOf(e, family).find((x) => x.id === a.memberId);
                  return m ? (
                    <AppText key={a.memberId} variant="body">
                      <AppText variant="bodyStrong">{m.firstName}: </AppText>
                      {a.answer}
                    </AppText>
                  ) : null;
                })}
            </Card>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function ColumnLabel({ title, date, tone }: { title: string; date: string; tone: 'then' | 'now' }) {
  return (
    <View style={[styles.columnLabel, tone === 'now' && { backgroundColor: colors.ink }]}>
      <AppText variant="overline" color={tone === 'now' ? colors.ochre : colors.inkMuted}>
        {title}
      </AppText>
      <AppText variant="caption" color={tone === 'now' ? colors.onAccent : colors.inkSoft} numberOfLines={1}>
        {date}
      </AppText>
    </View>
  );
}

function CompareRow({
  member,
  then,
  now,
  nowAge,
  revealAfter,
}: {
  member: FamilyMember;
  then?: Answer;
  now?: Answer;
  nowAge?: number;
  /** Reveal mode: the earlier answer appears after this many milliseconds. */
  revealAfter?: number;
}) {
  const { t } = useApp();
  const reduce = useReducedMotion();
  const [revealed, setRevealed] = useState(revealAfter === undefined);
  useEffect(() => {
    if (revealAfter === undefined) return;
    const timer = setTimeout(() => setRevealed(true), reduce ? 0 : revealAfter);
    return () => clearTimeout(timer);
  }, [revealAfter, reduce]);
  const thenFade = useFlip(revealed);
  const ageThen = then?.ageAtAnswer;
  const ageNow = now?.ageAtAnswer ?? nowAge;
  return (
    <Card style={{ gap: spacing.md, padding: spacing.lg }}>
      <View style={styles.memberRow}>
        <Avatar member={member} size={36} />
        <AppText variant="bodyStrong" style={{ flex: 1 }}>
          {member.firstName}
        </AppText>
        {ageThen !== undefined && ageNow !== undefined ? (
          <View style={styles.agePill}>
            <AppText variant="caption" color={colors.inkSoft}>
              {t('compare.ageThenNow', { then: ageThen, now: ageNow })}
            </AppText>
          </View>
        ) : null}
      </View>
      <View style={styles.columns}>
        <Animated.View style={[styles.cell, styles.cellThen, thenFade.style]} accessibilityLiveRegion="polite">
          {thenFade.shown ? (
            <AppText variant="quote" color={then?.answer ? colors.inkSoft : colors.inkFaint}>
              {then?.answer ? `“${then.answer}”` : t('compare.noAnswer')}
            </AppText>
          ) : (
            <View style={styles.veiled} accessibilityLabel={t('reveal.waiting')}>
              <SameDayIcon name="heart" size={18} variant="duo" />
            </View>
          )}
        </Animated.View>
        <View style={[styles.cell, styles.cellNow]}>
          <AppText variant="quote" color={now?.answer ? colors.ink : colors.inkFaint}>
            {now?.answer ? `“${now.answer}”` : t('compare.noAnswer')}
          </AppText>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  onceHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  addNow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', paddingVertical: 2 },
  editLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: spacing.xs },
  onceRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md },
  verbatim: { flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-start' },
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  columnsHeader: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  columnLabel: {
    flex: 1,
    backgroundColor: colors.backgroundDeep,
    borderRadius: radii.md,
    paddingVertical: 10,
    paddingHorizontal: 14,
    gap: 2,
  },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  agePill: {
    backgroundColor: colors.ochreSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  columns: { flexDirection: 'row', gap: spacing.sm },
  cell: { flex: 1, borderRadius: radii.md, padding: spacing.md, minHeight: 72 },
  cellThen: { backgroundColor: colors.surfaceMuted },
  veiled: { flex: 1, alignItems: 'center', justifyContent: 'center', opacity: 0.6 },
  closing: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
  cellNow: { backgroundColor: colors.terracottaSoft },
});
