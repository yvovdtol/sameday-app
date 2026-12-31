// AsyncStorage on Android stops writing at 6 MB in total. A family's memories
// of many years, plus the copy kept during a restore, need more than that.
const { withGradleProperties } = require('expo/config-plugins');

const NAME = 'AsyncStorage_db_size_in_MB';
const VALUE = '64';

module.exports = function withRoomForMemories(config) {
  return withGradleProperties(config, (mod) => {
    mod.modResults = mod.modResults.filter((p) => !(p.type === 'property' && p.key === NAME));
    mod.modResults.push({ type: 'property', key: NAME, value: VALUE });
    return mod;
  });
};
