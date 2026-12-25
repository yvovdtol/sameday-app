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
 * What goes out when is decided in src/domain/notificationPlan.ts: at most
 * one conversation note a day at the chosen time, planned up to three months
 * ahead and planned again whenever the app opens. Each is set for a local
 * date and time, so daylight-saving changes keep the reminder at e.g. 18:00.
 * Once tonight's question has been started, tonight's reminder is dropped.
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
      // The app-icon badge comes with the notification itself (iOS: also while the app is open).
      shouldSetBadge: true,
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
      await Notifications.requestPermissionsAsync({ ios: { allowAlert: true, allowBadge: true, allowSound: true } }),
    );
  } catch {
    return 'unsupported';
  }
}

export interface ReminderPlan {
  /**
   * Conversation notes, at most one per day (see planNotes): each with its
   * own general text. Empty when notifications are off.
   */
  reminders: { at: Date; title: string; body: string; badge?: number }[];
  channelName: string;
  /**
   * Optional monthly backup reminder: one notification at this moment (only
   * scheduled when it lies in the future). General text only.
   */
  backup?: { at: Date; title: string; body: string } | null;
}

/** expo-notifications counts weekdays 1 = Sunday … 7 = Saturday. */
export const toTriggerWeekday = (day: number) => (((day % 7) + 7) % 7) + 1;

/** Where a tap on a daily reminder leads: today's question. */
export const REMINDER_URL = '/today';

/**
 * Replace all scheduled reminders with the given plan (daily reminders and the
 * optional backup reminder). An empty plan cancels everything. Safe to call
 * often; it never asks for permission. Each daily reminder is a one-off
 * notification, so tonight's can be dropped as soon as the question has been
 * answered, and the next ones are planned again whenever the app opens.
 */
export function syncReminders(plan: ReminderPlan): Promise<SyncResult> {
  // One at a time: two overlapping runs would both clear first and then both plan, giving double reminders.
  const run = syncQueue.then(() => replaceReminders(plan));
  syncQueue = run;
  return run;
}

type SyncResult = 'scheduled' | 'off' | 'noPermission' | 'unsupported';
let syncQueue: Promise<unknown> = Promise.resolve();

async function replaceReminders(plan: ReminderPlan): Promise<SyncResult> {
  if (!supported) return 'unsupported';
  try {
    ensureHandler();
    await Notifications.cancelAllScheduledNotificationsAsync();
    const now = Date.now();
    const reminders = plan.reminders.filter((r) => r.at.getTime() > now);
    const backup = plan.backup && plan.backup.at.getTime() > now ? plan.backup : null;
    if (reminders.length === 0 && !backup) return 'off';
    if ((await reminderPermission()) !== 'granted') return 'noPermission';
    await ensureChannel(plan.channelName);
    if (backup) {
      await Notifications.scheduleNotificationAsync({
        content: { title: backup.title, body: backup.body },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: backup.at, channelId: CHANNEL_ID },
      });
    }
    for (const r of reminders) {
      await Notifications.scheduleNotificationAsync({
        content: { title: r.title, body: r.body, data: { url: REMINDER_URL }, ...(r.badge ? { badge: r.badge } : {}) },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: r.at, channelId: CHANNEL_ID },
      });
    }
    return 'scheduled';
  } catch {
    return 'unsupported';
  }
}

/**
 * Clear the app-icon badge ("1" while today's question waits). Never more than
 * 1, so there is nothing to count down: it is simply removed once today's
 * question has been started (answered or turns skipped), or when the badge is
 * switched off. Not every Android launcher shows badges; then this does nothing.
 */
export async function clearAppBadge(): Promise<void> {
  if (!supported) return;
  try {
    if ((await Notifications.getBadgeCountAsync()) > 0) await Notifications.setBadgeCountAsync(0);
  } catch {
    // Not available on this device: nothing to clear.
  }
}

/**
 * Open today's question when a reminder is tapped, also when the tap started
 * the app. Returns a function that stops listening.
 */
export function listenForReminderTaps(open: (url: string) => void): () => void {
  if (!supported) return () => undefined;
  const handle = (n: Notifications.Notification) => {
    const url = n.request.content.data?.url;
    if (url === REMINDER_URL) {
      open(url);
      Notifications.clearLastNotificationResponse();
    }
  };
  try {
    const last = Notifications.getLastNotificationResponse();
    if (last?.notification) handle(last.notification);
    const sub = Notifications.addNotificationResponseReceivedListener((r) => handle(r.notification));
    return () => sub.remove();
  } catch {
    return () => undefined;
  }
}
