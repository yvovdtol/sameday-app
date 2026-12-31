// Android 14+ switches on GWP-ASan, a memory checker, in about 1% of app starts.
// It walks the call stack, but Hermes runs JavaScript on a stack of its own, and
// that walk then crashes the app at start-up ("android_unsafe_frame_pointer_chase",
// seen twice in 20 emulator starts on 31-12-2026). It only helps to trace bugs, so off.
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withoutGwpAsan(config) {
  return withAndroidManifest(config, (mod) => {
    mod.modResults.manifest.application[0].$['android:gwpAsanMode'] = 'never';
    return mod;
  });
};
