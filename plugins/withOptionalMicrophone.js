// Speaking an answer is optional: phones and tablets without a microphone
// must still get SameDay. RECORD_AUDIO alone makes Google Play treat the
// microphone as required, so declare it as not required. The app hides the
// microphone button where speech recognition is unavailable.
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withOptionalMicrophone(config) {
  return withAndroidManifest(config, (mod) => {
    const manifest = mod.modResults.manifest;
    const features = (manifest['uses-feature'] ??= []);
    const name = 'android.hardware.microphone';
    const existing = features.find((f) => f.$?.['android:name'] === name);
    if (existing) existing.$['android:required'] = 'false';
    else features.push({ $: { 'android:name': name, 'android:required': 'false' } });
    return mod;
  });
};
