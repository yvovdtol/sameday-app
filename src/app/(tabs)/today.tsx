import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { LeafSprig } from '@/components/icons/Doodles';
import { SameDayIcon, type IconName } from '@/components/icons/SameDayIcon';
import { CATEGORY_ICONS } from '@/components/icons/semantic';
import { AvatarStack } from '@/components/MemberRow';
import { AppText, Button, Card, Icon, PressableScale, Screen } from '@/components/ui';
import { hasYoungWording, holidayNamePath, questionText, youngestAge } from '@/domain/questionEngine';
import { useApp } from '@/state/AppProvider';
import { useToday } from '@/state/useToday';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { colors, radii, spacing } from '@/theme/tokens';
import { daysBetween, formatDate, formatWeekday } from '@/utils/date';

function greetingKey(): 'today.greetingMorning' | 'today.greetingAfternoon' | 'today.greetingEvening' {
  const h = new Date().getHours();
  if (h < 12) return 'today.greetingMorning';
  if (h < 18) return 'today.greetingAfternoon';
  return 'today.greetingEvening';
}

/** 4. Today – tonight's question first; highlights of the day as a separate, optional card. */
export default function TodayScreen() {
  const { data, t, locale, dateLocale } = useApp();
  const today = useToday();
  const family = data.family!;
  const question = QUESTIONS_BY_ID[today.questionId] ?? today.daily.question;
  const previous = today.daily.previous;
  const first = today.order[0];
  const youngWording = hasYoungWording(question, locale, family, data.settings)
    ? questionText(question, locale, youngestAge(family), true)
    : null;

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

  const bannerHoliday = today.holiday ?? today.upcoming?.holiday;
  const holidayLine = today.holiday
    ? t('today.holidayToday', { name: t.dynamic(holidayNamePath(today.holiday)) })
    : today.upcoming
      ? today.upcoming.inDays === 1
        ? t('today.upcomingTomorrow', { name: t.dynamic(holidayNamePath(today.upcoming.holiday)) })
        : t('today.upcoming', { name: t.dynamic(holidayNamePath(today.upcoming.holiday)), days: today.upcoming.inDays })
      : null;

  return (
    <Screen>
      {/* Header */}
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <View style={styles.header}>
          <AppText variant="overline" color={colors.terracotta}>
            {formatWeekday(today.today, dateLocale)}
          </AppText>
          <AvatarStack members={family.members} size={30} />
        </View>
        <AppText variant="title">
          {t(greetingKey())},{'\n'}
          {family.name}
        </AppText>
      </FadeIn>

      {holidayLine ? (
        <FadeIn index={1}>
          <View style={styles.holiday}>
            {bannerHoliday ? <SameDayIcon name={bannerHoliday.icon as IconName} size={22} variant="duo" /> : null}
            <AppText variant="label" color={colors.inkSoft}>
              {holidayLine}
            </AppText>
          </View>
        </FadeIn>
      ) : null}

      {/* Question of the day */}
      <FadeIn index={2}>
        <Card style={styles.questionCard}>
          <View style={styles.questionTop}>
            <AppText variant="overline" color={colors.inkMuted}>
              {t('today.questionLabel')}
            </AppText>
            <View style={styles.categoryPill}>
              <SameDayIcon name={CATEGORY_ICONS[question.category]} size={16} variant="duo" />
              <AppText variant="caption" color={colors.inkSoft}>
                {t(`categories.${question.category}`)}
              </AppText>
            </View>
          </View>

          <AppText variant="question">{questionText(question, locale)}</AppText>

          {youngWording ? (
            <View style={styles.youngRow}>
              <SameDayIcon name="sparkle" size={15} variant="duo" />
              <AppText variant="caption" color={colors.inkMuted} style={{ flex: 1 }}>
                {youngWording}
              </AppText>
            </View>
          ) : null}

          {previous ? (
            <PressableScale
              onPress={() => router.push({ pathname: '/compare', params: { questionId: question.id } })}
              style={styles.anniversary}
              accessibilityLabel={t('today.compare')}
            >
              <SameDayIcon name="yearLoop" size={30} variant="duo" />
              <View style={{ flex: 1 }}>
                <AppText variant="label">
                  {today.daily.reason === 'anniversary'
                    ? t('today.anniversary')
                    : today.daily.reason === 'resurfaced'
                      ? t('today.resurfaced', { months: Math.max(6, Math.round(daysBetween(previous.date, today.today) / 30.4)) })
                      : t('today.askedBefore', { date: formatDate(previous.date, dateLocale) })}
                </AppText>
                <AppText variant="caption" color={colors.terracotta}>
                  {t('today.compare')} →
                </AppText>
              </View>
            </PressableScale>
          ) : null}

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
                ? router.push({ pathname: '/compare', params: { questionId: question.id } })
                : router.push('/answer')
            }
          />
        </Card>
      </FadeIn>

      {/* Highlights of today: separate from the question, always optional. */}
      <FadeIn index={3}>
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
            <AppText variant="caption" color={colors.inkMuted}>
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
      </FadeIn>

      {today.complete ? (
        <FadeIn index={4}>
          <View style={styles.saved}>
            <Icon name="check" size={16} color={colors.sage} strokeWidth={2.4} />
            <AppText variant="label" color={colors.inkMuted}>
              {t('today.answeredToday')}
            </AppText>
          </View>
        </FadeIn>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  anniversary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.terracottaSoft,
    borderRadius: radii.md,
    padding: spacing.md,
  },
  firstRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs },
  highlightRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  highlightAction: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.xs },
  saved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
