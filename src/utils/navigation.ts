import { router, type Href } from 'expo-router';

/**
 * Go back, or – when a screen was opened directly (a notification, a link,
 * a reload on the web) and there is nothing to go back to – go to a sensible
 * screen instead of doing nothing.
 */
export function goBack(fallback: Href = '/today') {
  if (router.canGoBack()) router.back();
  else router.replace(fallback);
}
