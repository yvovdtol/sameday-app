import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, ListRow, ToggleRow } from '@/components/ui';
import { requestReminderPermission } from '@/services/reminders';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { formatDate, todayISO, toISODate } from '@/utils/date';

/** Settings → "Back-up en herstel": last backup, make, restore, monthly reminder. */
export function BackupSettings() {
  const { data, t, actions, dateLocale } = useApp();
  const s = data.settings;

  const toggleReminder = async (on: boolean) => {
    if (!on) {
      actions.updateSettings({ backupReminderSince: undefined });
      return;
    }
    // Same permission as the question reminders; asked only when switched on.
    if ((await requestReminderPermission(t('notifications.channel'))) === 'granted') {
      actions.updateSettings({ backupReminderSince: todayISO() });
    }
  };

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="caption" color={colors.inkMuted}>
        {s.lastBackupAt
          ? t('backup.last', { date: formatDate(toISODate(new Date(s.lastBackupAt)), dateLocale) })
          : t('backup.never')}
      </AppText>
      <ListRow icon="download" title={t('backup.make')} onPress={() => router.push('/backup')} />
      <ListRow icon="refresh" title={t('restore.title')} onPress={() => router.push('/restore')} />
      <ToggleRow
        title={t('backup.reminder')}
        body={t('backup.reminderSetting')}
        value={!!s.backupReminderSince}
        onValueChange={(v) => void toggleReminder(v)}
      />
    </View>
  );
}
