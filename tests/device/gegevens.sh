#!/bin/bash
# Blijven de gegevens staan? (1) bij een update van de vorige versie, (2) na jaren gebruik.
APK=android/app/build/outputs/apk/release/app-release.apk
fout=0
open() { # open <naam> <zie> [herinnering]
  if maestro test --debug-output "uit/debug-$1" --test-output-dir "uit/beeld-$1" -e ZIE="$2" ${3:+-e HERINNERING="$3"} tests/device/open.yaml; then echo "GEGEVENS $1 goed"
  else
    fout=1; echo "GEGEVENS MIS $1"; adb exec-out screencap -p > uit/eind.png
    echo "FOTO $1 $(convert uit/eind.png -resize 220x -quality 45 jpg:- | base64 -w0)"
    adb logcat -d | grep -E "ReactNativeJS|FATAL|AndroidRuntime|SQLite|CursorWindow" | cut -c1-300 | tail -15
  fi
}
if [ -f oud.apk ]; then
  adb uninstall app.sameday.mobile; adb install oud.apk
  adb shell cmd locale set-app-locales app.sameday.mobile --user 0 --locales nl-NL
  maestro test --debug-output uit/debug-oud --test-output-dir uit/beeld-oud tests/device/eerste-gesprek.yaml || { fout=1; echo "MIS gesprek in de vorige versie"; }
  adb shell dumpsys alarm | grep -c "app.sameday.mobile" | sed 's/^/ALARMEN voor: /'
  adb install -r "$APK" && open update 'Vandaag' 'We hebben samen gelachen'
  sleep 3; adb shell dumpsys alarm | grep -c "app.sameday.mobile" | sed 's/^/ALARMEN na: /'
fi
node --no-warnings --import ./tests/register.mjs tests/device/veel-data.mts /tmp/veel.json
python3 tests/device/opslag.py heel /tmp/veel.json && open heel 'Jullie gegevens gaan nu niet open'
python3 tests/device/opslag.py delen /tmp/veel.json && open delen 'Vandaag' 'Pannenkoeken bij opa'
sleep 8; python3 tests/device/opslag.py toon
adb logcat -c; open opnieuw 'Vandaag' 'Pannenkoeken bij opa'
exit $fout
