/**
 * Developer tools: a "time travel" test for returning questions.
 *
 * Only available in development (Expo Go with the dev server) and in test
 * updates that were published with EXPO_PUBLIC_DEV_TOOLS=1. A production
 * build never sets that variable, so the tools are not in the public app.
 */
export const DEV_TOOLS_ENABLED = __DEV__ || process.env.EXPO_PUBLIC_DEV_TOOLS === '1';
