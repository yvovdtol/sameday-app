import { useEffect, useState } from 'react';
import { Linking, Platform, View } from 'react-native';
import { AppText, Button, Stepper, ToggleRow } from '@/components/ui';
import { parseTime, reminderPermission, requestReminderPermission, type ReminderPermission } from '@/services/reminders';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { formatTime } from '@/utils/date';

const pad = (n: number) => String(n).padStart(2, '0');

/**
 * Reminder on question days: off by default, can be switched off entirely.
 * Permission is only asked when a parent switches it on.
 */
export function ReminderSettings() {
  const { data, t, actions, dateLocale } = useApp();
  const s = data.settings;
  const [permission, setPermission] = useState<ReminderPermission | null>(null);
  const { hour, minute } = parseTime(s.reminderTime);

  useEffect(() => {
    let alive = true;
    void reminderPermission().then((p) => alive && setPermission(p));
    return () => {
      alive = false;
    };
  }, [s.notifications]);

  const setTime = (h: number, m: number) => actions.updateSettings({ reminderTime: `${pad(h)}:${pad(m)}` });

  const toggle = async (on: boolean) => {
    if (!on) {
      actions.updateSettings({ notifications: false });
      return;
    }
    const p = await requestReminderPermission(t('notifications.channel'));
    setPermission(p);
    if (p === 'granted') actions.updateSettings({ notifications: true });
  };

  return (
    <View style={{ gap: spacing.md }}>
      <ToggleRow
        title={t('settings.reminderOn')}
        body={t('settings.reminderBody')}
        value={s.notifications && permission !== 'denied' && permission !== 'unsupported'}
        onValueChange={(v) => void toggle(v)}
      />
      {permission === 'unsupported' ? (
        <AppText variant="caption" color={colors.inkMuted}>
          {t('settings.reminderUnsupported')}
        </AppText>
      ) : null}
      {permission === 'denied' ? (
        <View style={{ gap: spacing.xs }}>
          <AppText variant="caption" color={colors.terracotta}>
            {t('settings.reminderDenied')}
          </AppText>
          {Platform.OS !== 'web' ? (
            <Button small variant="secondary" label={t('settings.openDeviceSettings')} onPress={() => void Linking.openSettings()} />
          ) : null}
        </View>
      ) : null}
      {s.notifications && permission === 'granted' ? (
        <View style={{ gap: spacing.xs }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('settings.reminderTime')} · {formatTime(s.reminderTime, dateLocale)}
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
    </View>
  );
}
