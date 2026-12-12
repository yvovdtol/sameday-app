/**
 * Warnings for development only. Release builds log nothing, so error details
 * never end up in the device log (logcat), where other tools could read them.
 */
export function devWarn(message: string, err?: unknown): void {
  if (__DEV__) console.warn(`[SameDay] ${message}`, err);
}
