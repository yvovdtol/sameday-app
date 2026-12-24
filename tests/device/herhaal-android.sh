#!/bin/bash
# Herhaalt het eerste gesprek vaak en in wisselend tempo (ook sneller dan een mens), om
# fouten te vinden die alleen soms optreden. Elke ronde begint met hetzelfde pas aangemaakte gezin.
D=/data/data/app.sameday.mobile
mkdir -p uit; adb root >/dev/null; sleep 4
tik() { adb shell input tap "$1" "$2"; }
rust() { sleep "$(awk -v a="$1" -v b="$2" -v r=$RANDOM 'BEGIN{printf "%.2f", a+(b-a)*r/32767}')"; }
adb shell pm clear app.sameday.mobile >/dev/null
adb shell cmd locale set-app-locales app.sameday.mobile --user 0 --locales nl-NL
maestro test -e ALLEEN_START=ja --test-output-dir uit/start tests/device/eerste-gesprek.yaml || exit 1
sleep 3; adb shell am force-stop app.sameday.mobile; sleep 1
adb shell "rm -rf /data/local/tmp/begin; cp -a $D /data/local/tmp/begin"
fout=0
for i in $(seq 1 "${RONDES:-40}"); do
  adb shell "am force-stop app.sameday.mobile; rm -rf $D/files $D/databases $D/shared_prefs; cp -a /data/local/tmp/begin/files /data/local/tmp/begin/databases /data/local/tmp/begin/shared_prefs $D/" 2>/dev/null
  adb logcat -c
  adb shell am start -n app.sameday.mobile/.MainActivity >/dev/null
  case $((i % 4)) in 0) a=0.8 b=1.6;; 1) a=0.05 b=0.3;; *) a=0.2 b=0.9;; esac
  sleep 4; tik 846 1824; rust 0.5 1.2                 # uitleg op Vandaag
  tik 530 1103; rust 0.9 1.3; tik 530 2200            # begin, volgorde
  sleep 1.6; tik 846 1452; rust 0.4 0.9               # uitleg microfoon
  [ $((i % 4)) = 2 ] && { tik 939 1758; rust 0.5 2; } # inspreken
  # "Praat nog even verder" openen, en soms meteen weer dichtdoen vlak voor het antwoord.
  [ $((i % 4)) = 3 ] && { tik 290 1900; rust 0.3 0.8; [ $((i % 8)) = 7 ] && tik 290 1900; }
  tik 400 1650; sleep 1
  for p in een twee drie; do adb shell input text "$p"; rust $a $b; tik 699 1392; rust $a $b; done
  tik 682 2200; rust $a $b                            # voor het geval het toetsenbord dicht is
  sleep 0.6; tik 530 2200; rust 0.3 1.6               # terug naar vandaag
  tik 841 923; rust $a $b; tik 513 1560; sleep 3
  adb exec-out screencap -p > "uit/r$i.png"; adb logcat -d > "uit/r$i.txt"
  kleuren=$(convert "uit/r$i.png" -gravity center -crop 90%x80%+0+0 +repage -resize 120x -colors 32 -unique-colors txt:- | tail -n +2 | wc -l)
  mis=$(grep -E "handleHostException|FATAL EXCEPTION|ANR in|E ReactNativeJS" "uit/r$i.txt" | head -5 | cut -c1-600)
  scherm=$(adb shell dumpsys window | grep mCurrentFocus | grep -o 'app.sameday[^ }]*\|[a-z.]*launcher[^ }]*')
  echo "RONDE $i modus $((i % 4)) kleuren $kleuren scherm $scherm"
  if [ -n "$mis" ] || [ "$kleuren" -lt 6 ]; then
    fout=1; echo "MIS $i: $mis"; grep -n -A25 "handleHostException\|FATAL EXCEPTION" "uit/r$i.txt" | cut -c1-300 | head -60
    echo "FOTO $i mis.png $(convert "uit/r$i.png" -resize 220x -quality 45 jpg:- | base64 -w0)"
  elif [ $((i % 5)) = 0 ] || [ "$i" -le 4 ]; then
    echo "FOTO $i goed.png $(convert "uit/r$i.png" -resize 220x -quality 45 jpg:- | base64 -w0)"
  fi
done
exit $fout
