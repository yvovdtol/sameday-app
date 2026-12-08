import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { AvatarStack } from '@/components/MemberRow';
import { AppText, Button, Card, Icon, PressableScale, Screen } from '@/components/ui';
import { questionText, youngestAge } from '@/domain/questionEngine';
import { useApp } from '@/state/AppProvider';
import { useToday } from '@/state/useToday';
import { QUESTIONS_BY_ID } from '@/data/questions';
import { colors, radii, spacing } from '@/theme/tokens';
import { formatDate, formatWeekday } from '@/utils/date';

function greetingKey(): 'today.greetingMorning' | 'today.greetingAfternoon' | 'today.greetingEvening' {
  const h = new Date().getHours();
  if (h < 12) return 'today.greetingMorning';
  if (h < 18) return 'today.greetingAfternoon';
  return 'today.greetingEvening';
}

/** 4. Today – highlight of the day and tonight's question. */
export default function TodayScreen() {
  const { data, t, locale } = useApp();
  const today = useToday();
  const family = data.family!;
  const question = QUESTIONS_BY_ID[today.questionId] ?? today.daily.question;
  const previous = today.daily.previous;
  const first = today.order[0];
  const hasYoung = data.settings.ageAdaptive && youngestAge(family) <= 7 && !!question.youngText;

  const primaryLabel = today.complete
    ? t('today.viewToday')
    : today.started
      ? t('today.continueAnswering')
      : today.isQuestionDay
        ? t('today.start')
        : t('today.startAnyway');

  const holidayLine = today.holiday
    ? `${today.holiday.emoji ?? ''} ${t('today.holidayToday', { name: today.holiday.name[locale] })}`
    : today.upcoming
      ? `${today.upcoming.holiday.emoji ?? ''} ${
          today.upcoming.inDays === 1
            ? t('today.upcomingTomorrow', { name: today.upcoming.holiday.name[locale] })
            : t('today.upcoming', { name: today.upcoming.holiday.name[locale], days: today.upcoming.inDays })
        }`
      : null;

  return (
    <Screen>
      {/* Header */}
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <View style={styles.header}>
          <AppText variant="overline" color={colors.terracotta}>
            {formatWeekday(today.today, locale)}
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
            <AppText variant="label" color={colors.inkSoft}>
              {holidayLine.trim()}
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
              <AppText variant="caption" color={colors.inkSoft}>
                {t(`categories.${question.category}`)}
              </AppText>
            </View>
          </View>

          <AppText variant="question">{questionText(question, locale)}</AppText>

          {hasYoung && question.youngText ? (
            <View style={styles.youngRow}>
              <Icon name="sparkle" size={14} color={colors.ochre} />
              <AppText variant="caption" color={colors.inkMuted} style={{ flex: 1 }}>
                {question.youngText[locale]}
              </AppText>
            </View>
          ) : null}

          {previous ? (
            <PressableScale
              onPress={() => router.push({ pathname: '/compare', params: { questionId: question.id } })}
              style={styles.anniversary}
              accessibilityLabel={t('today.compare')}
            >
              <Icon name="calendar" size={18} color={colors.terracotta} />
              <View style={{ flex: 1 }}>
                <AppText variant="label">
                  {today.daily.reason === 'anniversary'
                    ? t('today.anniversary')
                    : t('today.askedBefore', { date: formatDate(previous.date, locale) })}
                </AppText>
                <AppText variant="caption" color={colors.terracotta}>
                  {t('today.compare')} →
                </AppText>
              </View>
            </PressableScale>
          ) : null}

          {first && !today.complete ? (
            <View style={styles.firstRow}>
              <Avatar kind={first.avatar} size={28} />
              <AppText variant="label" color={colors.inkSoft}>
                {t('today.order', { name: first.firstName })}
              </AppText>
            </View>
          ) : null}

          {!today.isQuestionDay && !today.started ? (
            <AppText variant="caption" color={colors.inkMuted}>
              {t('today.restDayBody', { date: formatWeekday(today.nextQuestionDay, locale) })}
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

      {/* Highlight of the day */}
      <FadeIn index={3}>
        <Card tone="sage" style={{ gap: spacing.sm }}>
          <View style={styles.questionTop}>
            <AppText variant="overline" color={colors.sage}>
              {t('today.highlightLabel')}
            </AppText>
            <Icon name="sparkle" size={16} color={colors.sage} />
          </View>
          <AppText variant="heading">{t('today.highlightPrompt')}</AppText>
          {today.entry && today.entry.answers.some((a) => a.highlight) ? (
            <View style={{ gap: spacing.sm, marginTop: spacing.xs }}>
              {today.entry.answers
                .filter((a) => a.highlight)
                .map((a) => {
                  const m = family.members.find((x) => x.id === a.memberId);
                  if (!m) return null;
                  return (
                    <View key={a.memberId} style={styles.highlightRow}>
                      <Avatar kind={m.avatar} size={28} />
                      <AppText variant="body" style={{ flex: 1 }}>
                        <AppText variant="bodyStrong">{m.firstName} </AppText>
                        {a.highlight}
                      </AppText>
                    </View>
                  );
                })}
            </View>
          ) : null}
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
  holiday: {
    alignSelf: 'flex-start',
    backgroundColor: colors.ochreSoft,
    borderRadius: radii.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  questionCard: { gap: spacing.lg, paddingVertical: spacing.xxl },
  questionTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoryPill: {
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
  saved: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
});
