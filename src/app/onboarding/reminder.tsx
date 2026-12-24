import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { QuestionDays } from '@/components/QuestionDays';
import { StepHeader } from '@/components/StepHeader';
import { AppText, Button, Card, Screen, Stepper, ToggleRow } from '@/components/ui';
import { parseTime, requestReminderPermission } from '@/services/reminders';
import { useApp } from '@/state/AppProvider';
import { useGuide } from '@/state/guide';
import { colors, spacing } from '@/theme/tokens';
import { formatTime } from '@/utils/date';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Onboarding step 2: when the family usually sits at the table. The reminder
 * is already on at 18:00 here; the phone only asks for permission after
 * "Yes, remind us". Without permission it simply stays off.
 */
export default function ReminderStep() {
  const { data, t, actions, dateLocale } = useApp();
  const guide = useGuide();
  const s = data.settings;
  const [wanted, setWanted] = useState(true);
  const [busy, setBusy] = useState(false);
  const { hour, minute } = parseTime(s.reminderTime);
  const setTime = (h: number, m: number) => actions.updateSettings({ reminderTime: `${pad(h)}:${pad(m)}` });
  const time = formatTime(s.reminderTime, dateLocale);

  const next = () => router.push('/onboarding/preferences');
  const withoutReminder = () => {
    actions.updateSettings({ notifications: false });
    next();
  };
  const remindUs = async () => {
    setBusy(true);
    const permission = await requestReminderPermission(t('notifications.channel'));
    setBusy(false);
    actions.updateSettings({ notifications: permission === 'granted' });
    next();
  };

  return (
    <Screen
      footer={
        <View style={{ gap: spacing.sm }}>
          {wanted ? (
            <>
              <Button
                label={t('guide.reminderYes', { time })}
                icon="arrowRight"
                disabled={busy}
                onPress={() => void remindUs()}
              />
              <Pressable onPress={withoutReminder} hitSlop={8} accessibilityRole="button" style={{ alignSelf: 'center' }}>
                <AppText variant="label" color={colors.inkMuted} align="center">
                  {t('guide.reminderNo')}
                </AppText>
              </Pressable>
              <AppText variant="caption" color={colors.inkFaint} align="center">
                {t('guide.reminderNote')}
              </AppText>
            </>
          ) : (
            <Button label={t('common.continue')} icon="arrowRight" onPress={withoutReminder} />
          )}
        </View>
      }
    >
      <StepHeader step={2} total={guide.on ? 4 : 3} />
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('guide.reminderTitle')}</AppText>
        <AppText color={colors.inkSoft}>{t('guide.reminderLead', { family: data.family?.name ?? '' })}</AppText>
      </FadeIn>

      <FadeIn index={1}>
        <Card style={{ gap: spacing.md }}>
          <ToggleRow
            title={t('settings.reminderOn')}
            body={t('guide.reminderShort')}
            value={wanted}
            onValueChange={setWanted}
          />
          {wanted ? (
            <View style={{ gap: spacing.xs }}>
              <AppText variant="overline" color={colors.inkMuted}>
                {t('settings.reminderTime')} · {time}
              </AppText>
              <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                <Stepper value={hour} onChange={(h) => setTime(h, minute)} min={0} max={23} format={pad} label={t('settings.reminderHour')} />
                <Stepper
                  value={Math.min(3, Math.round(minute / 15))}
                  onChange={(q) => setTime(hour, q * 15)}
                  min={0}
                  max={3}
                  format={(q) => pad(q * 15)}
                  label={t('settings.reminderMinute')}
                />
              </View>
            </View>
          ) : null}
        </Card>
      </FadeIn>

      <FadeIn index={2}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('onboarding.frequencyTitle')}
          </AppText>
          <QuestionDays />
        </Card>
      </FadeIn>
    </Screen>
  );
}
