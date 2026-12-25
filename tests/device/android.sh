#!/bin/bash
# Installeert de gebouwde app op een Android-emulator en speelt het eerste gesprek een paar keer na.
mkdir -p uit
sudo apt-get install -qq -y imagemagick >/dev/null 2>&1
adb install -r android/app/build/outputs/apk/release/app-release.apk
# Meldingen van andere apps (de trage launcher) mogen de proef niet afdekken.
adb shell settings put global hide_error_dialogs 1
adb root >/dev/null; sleep 4; adb shell pm disable-user --user 0 com.google.android.apps.nexuslauncher
sleep 45
# De emulator start met animaties uit. Dan slaat de app haar eigen animaties over en blijven
# fouten daarin verborgen (zoals het witte scherm van 24-12-2026), dus zet ze hier weer aan.
for a in window_animation_scale transition_animation_scale animator_duration_scale; do adb shell settings put global $a 1; done
fout=0
for i in ${RONDES:-1}; do
  adb shell pm clear app.sameday.mobile
  adb shell cmd locale set-app-locales app.sameday.mobile --user 0 --locales nl-NL
  adb logcat -c
  maestro test --debug-output "uit/debug$i" --test-output-dir "uit/beeld$i" tests/device/eerste-gesprek.yaml || { fout=1; adb exec-out screencap -p > "uit/eind$i.png"; }
  sleep 2
  adb logcat -d > "uit/log$i.txt"
  adb shell pidof app.sameday.mobile
  grep -E "ReactNativeJS|FATAL|AndroidRuntime|handleHostException|ANR in" "uit/log$i.txt" | cut -c1-400 | tail -30
  # Kleine foto's in het logboek, zodat ze zonder download te bekijken zijn.
  for p in uit/eind$i.png $(find "uit/beeld$i" -name '*.png' | sort); do
    [ -s "$p" ] && echo "FOTO $i $(basename "$p") $(convert "$p" -resize 220x -quality 45 jpg:- | base64 -w0)"
  done
done
RONDES=${HERHAAL:-40} bash tests/device/herhaal-android.sh || fout=1
exit $fout
