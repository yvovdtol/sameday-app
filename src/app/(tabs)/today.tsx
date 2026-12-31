import { router } from 'expo-router';
import { type ComponentRef, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { LeafSprig } from '@/components/icons/Doodles';
import { SameDayIcon, type IconName } from '@/components/icons/SameDayIcon';
import { CATEGORY_ICONS, SPECIAL_DAY_ICONS } from '@/components/icons/semantic';
import { AvatarStack } from '@/components/MemberRow';
import { FlashbackCard } from '@/components/flashback/FlashbackCard';
import { CoachMark } from '@/components/CoachMark';
import { useGuide } from '@/state/guide';
import { LEGAL } from '@/config/legal';
import { termsCurrent } from '@/services/terms';
import { activeMembers, ageCheckDue, backupNudgeDue } from '@/domain/family';
import { AppText, Button, Card, Icon, Screen } from '@/components/ui';
import { QUESTIONS_BY_ID } from '@/content/questions';
import {
  alternativeQuestion,
  hasYoungWording,
  holidayNamePath,
  questionForDay,
  questionText,
  youngestAge,
} from '@/domain/questionEngine';
import { flashbackFor, flashbackLater } from '@/domain/flashback';
import { familyStats, milestoneLabel, milestones } from '@/domain/stats';
import type { SpecialDay } from '@/domain/types';
import { ShareSheet } from '@/components/share/ShareSheet';
import { useApp } from '@/state/AppProvider';
import { useToday } from '@/state/useToday';
import { useFlip } from '@/theme/motion';
import { colors, radii, spacing } from '@/theme/tokens';
import { daysBetween, formatDate, formatWeekday } from '@/utils/date';
import { ageLabel, childAge, memberGroup } from '@/domain/age';

type GreetingKey = 'today.greetingMorning' | 'today.greetingAfternoon' | 'today.greetingEvening' | 'today.greetingNight';

function greetingKey(): GreetingKey {
  const h = new Date().getHours();
  if (h < 5) return 'today.greetingNight';
  if (h < 12) return 'today.greetingMorning';
  if (h < 18) return 'today.greetingAfternoon';
  return 'today.greetingEvening';
}

/** 4. Today – tonight's question first; highlights of the day as a separate, optional card. */
export default function TodayScreen() {
  const { data, t, locale, dateLocale, actions, profile, terms } = useApp();
  const today = useToday();
  const family = data.family!;
  const question = QUESTIONS_BY_ID[today.questionId] ?? today.daily.question;
  const previous = today.daily.previous;
  const first = today.order[0];
  const youngWording = hasYoungWording(question, locale, family, data.settings)
    ? questionText(question, locale, youngestAge(family), true)
    : null;
  // Only the question block fades when another question is chosen.
  const questionFade = useFlip(question.id);
  const shownQuestion = QUESTIONS_BY_ID[questionFade.shown] ?? question;

  // Step-by-step explanation: first the question, after the first conversation the highlights.
  const guide = useGuide();
  const questionRef = useRef<ComponentRef<typeof View>>(null);
  const highlightRef = useRef<ComponentRef<typeof View>>(null);
  // Small screens: when the whole card is too tall, only the question itself is lit up.
  const questionTextRef = useRef<ComponentRef<typeof View>>(null);
  const firstSpeaker = first?.firstName ?? '';
  const talkedBefore = data.entries.some((e) => e.answers.some((a) => a.answer?.trim()));

  // Questions already shown today, so "another question" never repeats one.
  const [tried, setTried] = useState<string[]>([]);
  const [sharing, setSharing] = useState<string | null>(null);
  const suggested = useMemo(
    () => questionForDay(today.today, family, data.settings, data.entries, { specialDays: data.specialDays }).question,
    [today.today, family, data.settings, data.entries, data.specialDays],
  );
  const chosen = !!data.questionOverrides[today.today] && !today.started;

  const otherQuestion = () => {
    const seen = [...new Set([...tried, suggested.id, question.id])];
    const alt = alternativeQuestion(today.today, family, data.settings, data.entries, seen);
    if (!alt) return;
    setTried([...seen, alt.id]);
    actions.chooseQuestion(today.today, alt.id);
  };

  const primaryLabel = today.complete
    ? t('today.viewToday')
    : today.started
      ? t('today.continueAnswering')
      : today.isQuestionDay
        ? t('today.start')
        : t('today.startAnyway');

  const todaysHighlights = family.members.flatMap((member) => {
    const h = data.highlights.find((x) => x.date === today.today && x.memberId === member.id);
    return h ? [{ member, text: h.text }] : [];
  });

  const stats = useMemo(() => familyStats(data), [data]);
  const ageCheck = ageCheckDue(family, data.settings.lastAgeCheck, today.today);
  // One quiet card at a time: the backup suggestion waits for the others.
  const termsOutdated = terms !== undefined && !termsCurrent(terms, LEGAL.version);
  // A rare surprise with the family's own older answers (src/domain/flashback.ts).
  const flashback = useMemo(() => flashbackFor(data, today.today, today.questionId), [data, today.today, today.questionId]);
  const showFlashback = !ageCheck && !termsOutdated && !!flashback;
  const backupNudge = !showFlashback && !ageCheck && !termsOutdated && backupNudgeDue(data, today.today);
  const freshMilestone = useMemo(
    () => milestones(data).find((m) => m.date && daysBetween(m.date, today.today) <= 2),
    [data, today.today],
  );

  const special = today.daily.specialDay;
  const bannerHoliday = today.holiday ?? today.upcoming?.holiday;
  const holidayLine = special
    ? specialLine(special, family.members, t)
    : today.holiday
      ? t('today.holidayToday', { name: t.dynamic(holidayNamePath(today.holiday)) })
      : today.upcoming
        ? today.upcoming.inDays === 1
          ? t('today.upcomingTomorrow', { name: t.dynamic(holidayNamePath(today.upcoming.holiday)) })
          : t('today.upcoming', { name: t.dynamic(holidayNamePath(today.upcoming.holiday)), days: today.upcoming.inDays })
        : null;

  // A returning question: old answers stay hidden until everyone has answered again.
  const returningLine = previous
    ? today.daily.reason === 'anniversary'
      ? t('today.anniversary')
      : t('today.returning', { date: formatDate(previous.date, dateLocale) })
    : null;

  return (
    <Screen>
      {/* Header */}
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        {profile === 'test' ? (
          <AppText variant="caption" color={colors.plum} accessibilityRole="text">
            {t('profile.badge')}
          </AppText>
        ) : null}
        <View style={styles.header}>
          <AppText variant="overline" color={colors.terracotta}>
            {formatWeekday(today.today, dateLocale)}
          </AppText>
          <AvatarStack members={today.members} size={30} />
        </View>
        <AppText variant="title">
          {t(greetingKey())},{'\n'}
          {family.name}
        </AppText>
      </FadeIn>

      {holidayLine ? (
        <FadeIn index={1}>
          <View style={styles.holiday}>
            <SameDayIcon
              name={special ? SPECIAL_DAY_ICONS[special.kind] : (bannerHoliday!.icon as IconName)}
              size={22}
              variant="duo"
            />
            <AppText variant="label" color={colors.inkSoft}>
              {holidayLine}
            </AppText>
          </View>
        </FadeIn>
      ) : null}

      {/* Question of the day: the heart of SameDay */}
      <FadeIn index={2}>
        <Animated.View style={questionFade.style}>
        <View ref={questionRef} collapsable={false}>
        <Card style={styles.questionCard}>
          <View ref={questionTextRef} collapsable={false} style={{ gap: spacing.lg }}>
            <View style={styles.questionTop}>
              <AppText variant="overline" color={colors.inkMuted}>
                {t('today.questionLabel')}
              </AppText>
              <View style={styles.topRight}>
                <View style={styles.categoryPill}>
                  <SameDayIcon name={CATEGORY_ICONS[shownQuestion.category]} size={16} variant="duo" />
                  <AppText variant="caption" color={colors.inkSoft}>
                    {t(`categories.${shownQuestion.category}`)}
                  </AppText>
                </View>
                <Pressable
                  onPress={() => setSharing(shownQuestion.id)}
                  hitSlop={8}
                  style={styles.shareButton}
                  accessibilityRole="button"
                  accessibilityLabel={t('share.button')}
                >
                  <Icon name="share" size={18} color={colors.inkMuted} />
                </Pressable>
              </View>
            </View>

            <AppText variant="question">{questionText(shownQuestion, locale)}</AppText>

            {youngWording && shownQuestion.id === question.id ? (
              <View style={styles.youngRow}>
                <SameDayIcon name="sprout" size={15} variant="duo" />
                <AppText variant="caption" color={colors.inkSoft} style={{ flex: 1 }}>
                  {youngWording}
                </AppText>
              </View>
            ) : null}

            {returningLine && !today.complete ? (
              <View style={styles.returning}>
                <SameDayIcon name="yearLoop" size={28} variant="duo" />
                <AppText variant="label" style={{ flex: 1 }}>
                  {returningLine}
                </AppText>
              </View>
            ) : null}
          </View>

          {first && !today.complete ? (
            <View style={styles.firstRow}>
              <Avatar member={first} size={28} />
              <AppText variant="label" color={colors.inkSoft}>
                {t('today.order', { name: first.firstName })}
              </AppText>
            </View>
          ) : null}

          {!today.isQuestionDay && !today.started ? (
            <AppText variant="caption" color={colors.inkMuted}>
              {t('today.restDayBody', { date: formatWeekday(today.nextQuestionDay, dateLocale) })}
            </AppText>
          ) : null}

          <Button
            label={primaryLabel}
            icon={today.complete ? 'book' : 'arrowRight'}
            variant={today.complete ? 'secondary' : 'primary'}
            onPress={() =>
              today.complete
                ? router.push({ pathname: '/compare', params: { questionId: question.id, reveal: '1' } })
                : router.push('/answer')
            }
          />

          {/* Subtle: another question, only before the conversation starts. */}
          {!today.started ? (
            <View style={styles.quietRow}>
              <Pressable onPress={otherQuestion} hitSlop={8} accessibilityRole="button" style={styles.quietLink}>
                <Icon name="shuffle" size={15} color={colors.inkMuted} />
                <AppText variant="caption" color={colors.inkMuted}>
                  {t('today.otherQuestion')}
                </AppText>
              </Pressable>
              {chosen ? (
                <Pressable
                  onPress={() => actions.chooseQuestion(today.today, null)}
                  hitSlop={8}
                  accessibilityRole="button"
                  style={styles.quietLink}
                >
                  <AppText variant="caption" color={colors.inkMuted}>
                    {t('today.backToQuestion')}
                  </AppText>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </Card>
        </View>
        </Animated.View>
      </FadeIn>

      {/* Family Flashback: a few times a year, after tonight's question. */}
      {showFlashback ? (
        <FadeIn index={3}>
          <FlashbackCard
            onOpen={() => router.push('/flashback')}
            onLater={() => actions.updateSettings({ flashback: flashbackLater(data.settings.flashback, today.today) })}
          />
        </FadeIn>
      ) : null}

      {/* Highlights of today: separate from the question, always optional. */}
      <FadeIn index={3}>
        <View ref={highlightRef} collapsable={false}>
        <Card tone="sage" style={{ gap: spacing.sm, overflow: 'hidden' }} onPress={() => router.push('/highlights')}>
          <LeafSprig scale={0.9} style={styles.sprig} />
          <AppText variant="overline" color={colors.sage}>
            {t('today.highlightLabel')}
          </AppText>
          <AppText variant="heading">{t('today.highlightPrompt')}</AppText>
          {todaysHighlights.length > 0 ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              {todaysHighlights.map(({ member, text }) => (
                <View key={member.id} style={styles.highlightRow}>
                  <Avatar member={member} size={28} />
                  <AppText variant="body" style={{ flex: 1 }}>
                    <AppText variant="bodyStrong">{member.firstName} </AppText>
                    {text}
                  </AppText>
                </View>
              ))}
            </View>
          ) : (
            <AppText variant="caption" color={colors.inkSoft}>
              {t('today.highlightOptional')}
            </AppText>
          )}
          <View style={styles.highlightAction}>
            <Icon name={todaysHighlights.length ? 'edit' : 'plus'} size={16} color={colors.ink} />
            <AppText variant="label">
              {todaysHighlights.length ? t('today.highlightsEdit') : t('today.highlightsAdd')}
            </AppText>
          </View>
        </Card>
        </View>
      </FadeIn>

      <CoachMark
        step="today"
        target={questionRef}
        fallbackTarget={questionTextRef}
        active
        title={t('guide.todayTitle')}
        body={firstSpeaker ? t('guide.todayBody', { name: firstSpeaker }) : t('guide.todayBodyPlain')}
      />
      <CoachMark
        step="highlights"
        target={highlightRef}
        // After the first conversation, and never at the same time as the first part.
        active={(talkedBefore || guide.state?.pending === 'highlights') && !guide.shows('today')}
        title={t('guide.highlightsTitle')}
        body={t('guide.highlightsBody')}
      />

      {/* Updated terms: shown until the new version is explicitly accepted (stored on this device only). */}
      {terms !== undefined && !termsCurrent(terms, LEGAL.version) ? (
        <FadeIn index={4}>
          <Card tone="muted" style={{ gap: spacing.sm }}>
            <AppText variant="bodyStrong">{t('legalUpdate.title')}</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              {t('legalUpdate.body', { version: LEGAL.version })}
            </AppText>
            <View style={styles.ageCheckActions}>
              <Button
                small
                variant="secondary"
                label={t('legalUpdate.read')}
                onPress={() => router.push({ pathname: '/legal', params: { doc: 'terms' } })}
              />
              <Button
                small
                icon="check"
                label={t('legalUpdate.ok')}
                onPress={() => void actions.acceptTerms()}
              />
            </View>
          </Card>
        </FadeIn>
      ) : null}

      {/* Once a year: are the ages still right? Never blocks anything. */}
      {ageCheck ? (
        <FadeIn index={4}>
          <Card tone="muted" style={{ gap: spacing.sm }}>
            <AppText variant="bodyStrong">{t('ageCheck.title')}</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              {activeMembers(family)
                .map((m) => {
                  const label = ageLabel(t, childAge(m, today.today), memberGroup(m, today.today) === 'teen' ? 'teen' : undefined);
                  return label ? `${m.firstName} ${label}` : m.firstName;
                })
                .join(' · ')}
            </AppText>
            <View style={styles.ageCheckActions}>
              <Button
                small
                variant="secondary"
                label={t('ageCheck.edit')}
                onPress={() => {
                  actions.updateSettings({ lastAgeCheck: today.today });
                  router.push('/settings');
                }}
              />
              <Button
                small
                icon="check"
                label={t('ageCheck.ok')}
                onPress={() => actions.updateSettings({ lastAgeCheck: today.today })}
              />
            </View>
          </Card>
        </FadeIn>
      ) : null}

      {/* After a long time without a backup: a calm suggestion, easy to put off. */}
      {backupNudge ? (
        <FadeIn index={4}>
          <Card tone="muted" style={{ gap: spacing.sm }}>
            <AppText variant="bodyStrong">{t('backup.nudgeTitle')}</AppText>
            <AppText variant="caption" color={colors.inkMuted}>
              {t('backup.nudgeBody')}
            </AppText>
            <View style={styles.ageCheckActions}>
              <Button small variant="secondary" label={t('backup.later')} onPress={() => actions.snoozeBackupNudge()} />
              <Button small icon="download" label={t('backup.make')} onPress={() => router.push('/backup')} />
            </View>
          </Card>
        </FadeIn>
      ) : null}

      {/* A quiet footer: saved, moments shared, a fresh milestone. */}
      <FadeIn index={4} style={styles.footer}>
        {today.complete ? (
          <View style={styles.saved}>
            <Icon name="check" size={16} color={colors.sage} strokeWidth={2.4} />
            <AppText variant="label" color={colors.inkMuted}>
              {t('today.answeredToday')}
            </AppText>
          </View>
        ) : null}
        {freshMilestone ? (
          <Pressable onPress={() => router.push('/family')} style={styles.saved} accessibilityRole="button">
            <SameDayIcon name="flag" size={16} variant="duo" />
            <AppText variant="label" color={colors.inkSoft}>
              {t('today.newMilestone', { name: milestoneLabel(t.dynamic, freshMilestone.id) })}
            </AppText>
          </Pressable>
        ) : null}
        {stats.moments > 0 ? (
          <AppText variant="caption" color={colors.inkMuted} align="center">
            {t('today.momentsShared', { count: stats.moments })}
          </AppText>
        ) : null}
      </FadeIn>
      <ShareSheet questionId={sharing} onClose={() => setSharing(null)} />
    </Screen>
  );
}

/** Banner text for a family day. */
function specialLine(day: SpecialDay, members: { id: string; firstName: string }[], t: ReturnType<typeof useApp>['t']) {
  if (day.kind === 'birthday') {
    const name = members.find((m) => m.id === day.memberId)?.firstName ?? day.title;
    return t('today.birthday', { name });
  }
  const kindName = t.dynamic(`specialDays.${day.kind}`);
  const school = day.kind === 'schoolStart' || day.kind === 'schoolEnd';
  return t('today.specialToday', { name: school && day.title ? `${kindName} · ${day.title}` : day.title || kindName });
}

const styles = StyleSheet.create({
  ageCheckActions: { flexDirection: 'row', gap: spacing.sm, justifyContent: 'flex-end' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
  sprig: { position: 'absolute', right: 6, bottom: -6, opacity: 0.9 },
  holiday: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    alignSelf: 'flex-start',
    backgroundColor: colors.ochreSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  questionCard: { gap: spacing.lg, paddingVertical: spacing.xxl },
  questionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  shareButton: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', marginRight: -6 },
  categoryPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderWidth: 1,
    borderColor: colors.line,
  },
  youngRow: { flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: -spacing.xs },
  returning: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.terracottaSoft,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  firstRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  quietRow: { flexDirection: 'row', justifyContent: 'center', gap: spacing.lg, marginTop: -spacing.xs },
  quietLink: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
  highlightRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  highlightAction: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.xs },
  footer: { alignItems: 'center', gap: spacing.xs },
  saved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
