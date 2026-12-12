/**
 * Dynamic layer over app.json. Builds for families outside the team (eas.json
 * profiles `beta` and `production`) set SAMEDAY_UPDATES=off: expo-updates is then
 * disabled, so the app never contacts Expo's update servers. New versions arrive
 * through the store or a new build instead.
 */
module.exports = ({ config }) => {
  if (process.env.SAMEDAY_UPDATES !== 'off') return config;
  return { ...config, updates: { ...config.updates, enabled: false, checkAutomatically: 'NEVER' } };
};
