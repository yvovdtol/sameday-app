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
# Waarom een app-proces stopte: ook crashes in de systeemlaag en beëindiging door Android zelf.
waarom() { adb logcat -d -b all | grep -E "Fatal signal|FATAL|DEBUG +:|am_crash|am_kill|am_proc_died|Killing|Force stopping|handleHostException|lowmemorykiller" | grep -iE "sameday|signal|DEBUG" | cut -c1-260 | tail -40; }
# Na het wissen sluit Android de oude taak iets later; wie meteen start, ziet de app dan verdwijnen.
wis() { adb shell am force-stop app.sameday.mobile; adb shell pm clear app.sameday.mobile >/dev/null; sleep 4; }
# Vaak vers opstarten, met een pas gewist toestel.
for i in $(seq 1 "${STARTS:-10}"); do
  wis
  adb shell cmd locale set-app-locales app.sameday.mobile --user 0 --locales nl-NL
  adb logcat -b all -c
  adb shell am start -n app.sameday.mobile/.MainActivity >/dev/null; sleep 9
  if [ -n "$(adb shell pidof app.sameday.mobile)" ] && adb shell dumpsys window | grep mCurrentFocus | grep -q sameday; then echo "START $i goed"
  else fout=1; echo "START MIS $i"; waarom; fi
done
for i in ${RONDES:-1 2 3 4}; do
  wis
  adb shell cmd locale set-app-locales app.sameday.mobile --user 0 --locales nl-NL
  adb logcat -b all -c
  maestro test --debug-output "uit/debug$i" --test-output-dir "uit/beeld$i" tests/device/eerste-gesprek.yaml && echo "RONDE $i goed" || { fout=1; echo "MIS $i"; adb exec-out screencap -p > "uit/eind$i.png"; }
  sleep 2
  adb logcat -d > "uit/log$i.txt"
  adb shell pidof app.sameday.mobile || waarom
  grep -E "ReactNativeJS|FATAL|AndroidRuntime|handleHostException|ANR in" "uit/log$i.txt" | cut -c1-400 | tail -30
  # Kleine foto's in het logboek, zodat ze zonder download te bekijken zijn.
  for p in uit/eind$i.png $(find "uit/beeld$i" -name '*.png' | sort); do
    [ -s "$p" ] && echo "FOTO $i $(basename "$p") $(convert "$p" -resize 220x -quality 45 jpg:- | base64 -w0)"
  done
done
exit $fout
