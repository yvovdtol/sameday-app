import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, IosAuthorizationStatus } from 'expo-notifications';
import { parseTime } from '@/utils/time';

export { nextBackupReminder, parseTime } from '@/utils/time';

/**
 * Local reminders on question days. Only local notifications are used: no
 * push server, no token, nothing leaves the device. The text is always the
 * general "today's question is ready" line – never a name or an answer, so a
 * locked screen reveals nothing about the family.
 *
 * One weekly trigger per question day at the chosen time. The operating system
 * fires them in local wall-clock time, so daylight-saving changes and travel
 * across time zones keep the reminder at e.g. 18:00 local time.
 */

const CHANNEL_ID = 'reminders';
const supported = Platform.OS === 'ios' || Platform.OS === 'android';

export type ReminderPermission = 'granted' | 'denied' | 'undetermined' | 'unsupported';

let handlerSet = false;
function ensureHandler() {
  if (!supported || handlerSet) return;
  handlerSet = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

async function ensureChannel(name: string) {
  if (Platform.OS !== 'android') return;
  // Android 13+ shows the permission prompt only once a channel exists.
  await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
    name,
    importance: AndroidImportance.DEFAULT,
  });
}

function toPermission(s: Notifications.NotificationPermissionsStatus): ReminderPermission {
  if (s.granted) return 'granted';
  if (s.ios?.status === IosAuthorizationStatus.PROVISIONAL) return 'granted';
  return s.status === 'undetermined' ? 'undetermined' : 'denied';
}

export async function reminderPermission(): Promise<ReminderPermission> {
  if (!supported) return 'unsupported';
  try {
    return toPermission(await Notifications.getPermissionsAsync());
  } catch {
    return 'unsupported';
  }
}

/** Ask the operating system for permission (only after a parent switches reminders on). */
export async function requestReminderPermission(channelName: string): Promise<ReminderPermission> {
  if (!supported) return 'unsupported';
  try {
    await ensureChannel(channelName);
    const current = await Notifications.getPermissionsAsync();
    if (toPermission(current) === 'granted') return 'granted';
    return toPermission(
      await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: false, allowSound: true } }),
    );
  } catch {
    return 'unsupported';
  }
}

export interface ReminderPlan {
  enabled: boolean;
  /** Question days, 0 = Sunday … 6 = Saturday. */
  days: number[];
  /** HH:mm, local time. */
  time: string;
  title: string;
  body: string;
  channelName: string;
  /**
   * Optional monthly backup reminder: one notification at this moment (only
   * scheduled when it lies in the future). General text only.
   */
  backup?: { at: Date; title: string; body: string } | null;
}


/** expo-notifications counts weekdays 1 = Sunday … 7 = Saturday. */
export const toTriggerWeekday = (day: number) => (((day % 7) + 7) % 7) + 1;

/**
 * Replace all scheduled reminders with the given plan (question days and the
 * optional backup reminder). Switching both off cancels everything. Safe to call often; it never asks for permission.
 */
export async function syncReminders(plan: ReminderPlan): Promise<'scheduled' | 'off' | 'noPermission' | 'unsupported'> {
  if (!supported) return 'unsupported';
  try {
    ensureHandler();
    await Notifications.cancelAllScheduledNotificationsAsync();
    const questions = plan.enabled && plan.days.length > 0;
    const backup = plan.backup && plan.backup.at.getTime() > Date.now() ? plan.backup : null;
    if (!questions && !backup) return 'off';
    if ((await reminderPermission()) !== 'granted') return 'noPermission';
    await ensureChannel(plan.channelName);
    if (backup) {
      await Notifications.scheduleNotificationAsync({
        content: { title: backup.title, body: backup.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: backup.at, channelId: CHANNEL_ID },
      });
    }
    if (!questions) return 'scheduled';
    const { hour, minute } = parseTime(plan.time);
    for (const day of [...new Set(plan.days)]) {
      await Notifications.scheduleNotificationAsync({
        content: { title: plan.title, body: plan.body },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
          weekday: toTriggerWeekday(day),
          hour,
          minute,
          channelId: CHANNEL_ID,
        },
      });
    }
    return 'scheduled';
  } catch {
    return 'unsupported';
  }
}
