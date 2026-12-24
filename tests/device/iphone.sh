#!/bin/bash
# Installeert de gebouwde app op een iPhone-simulator en speelt het eerste gesprek een paar keer na.
mkdir -p uit
APP=$(ls -d ios/build/Build/Products/Release-iphonesimulator/*.app | head -1)
UDID=$(xcrun simctl list devices available -j | python3 -c "
import json,sys
d=[x for k,v in json.load(sys.stdin)['devices'].items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')]
print(d[-1]['udid'])")
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl list devices booted
xcrun simctl spawn "$UDID" defaults write -g AppleLanguages -array nl
xcrun simctl spawn "$UDID" defaults write -g AppleLocale nl_NL
fout=0
for i in ${RONDES:-1}; do
  # Elke ronde begint als een nieuwe installatie.
  xcrun simctl uninstall "$UDID" app.sameday.mobile; xcrun simctl keychain "$UDID" reset
  xcrun simctl install "$UDID" "$APP"
  xcrun simctl spawn "$UDID" log stream --level debug --predicate 'process == "SameDay"' > "uit/log$i.txt" 2>&1 & LOG=$!
  xcrun simctl io "$UDID" recordVideo --codec h264 -f "uit/film$i.mp4" & FILM=$!
  maestro --device "$UDID" test --debug-output "uit/debug$i" --test-output-dir "uit/beeld$i" tests/device/eerste-gesprek.yaml || { fout=1; xcrun simctl io "$UDID" screenshot "uit/eind$i.png"; }
  sleep 2; kill -INT $FILM; kill $LOG; wait $FILM 2>/dev/null
  xcrun simctl spawn "$UDID" launchctl list | grep -c sameday
  grep -iE "RCTFatal|Unhandled JS|\[javascript\]|NSException|fault" "uit/log$i.txt" | cut -c1-400 | tail -20
  # Kleine foto's in het logboek, zodat ze zonder download te bekijken zijn.
  for p in uit/eind$i.png $(find "uit/beeld$i" -name '*.png' | sort); do
    [ -s "$p" ] && sips -Z 480 -s format jpeg -s formatOptions 40 "$p" --out /tmp/f.jpg >/dev/null && echo "FOTO $i $(basename "$p") $(base64 -i /tmp/f.jpg | tr -d '\n')"
  done
done
# Daarna vaak herhalen, elke ronde met hetzelfde pas aangemaakte gezin.
xcrun simctl terminate "$UDID" app.sameday.mobile; xcrun simctl uninstall "$UDID" app.sameday.mobile; xcrun simctl keychain "$UDID" reset
xcrun simctl install "$UDID" "$APP"
maestro --device "$UDID" test -e ALLEEN_START=ja tests/device/eerste-gesprek.yaml || fout=1
xcrun simctl terminate "$UDID" app.sameday.mobile
DATA=$(xcrun simctl get_app_container "$UDID" app.sameday.mobile data); rm -rf /tmp/begin; cp -a "$DATA" /tmp/begin
for i in $(seq 1 "${HERHAAL:-15}"); do
  xcrun simctl terminate "$UDID" app.sameday.mobile 2>/dev/null; sleep 1
  for m in Documents Library; do rm -rf "$DATA/$m"; cp -a "/tmp/begin/$m" "$DATA/$m"; done
  T=$(( (i % 3) * 400 + 50 ))
  if maestro --device "$UDID" test -e TEMPO=$T -e PRAAT=$([ $((i % 2)) = 0 ] && echo ja || echo nee) tests/device/herhaal-iphone.yaml > /tmp/m.txt 2>&1; then echo "RONDE $i tempo $T goed"
  else
    fout=1; echo "MIS $i tempo $T"; tail -25 /tmp/m.txt
    xcrun simctl spawn "$UDID" launchctl list | grep sameday || echo "app draait niet meer"
    xcrun simctl io "$UDID" screenshot /tmp/m.png >/dev/null 2>&1; sips -Z 480 -s format jpeg -s formatOptions 40 /tmp/m.png --out /tmp/f.jpg >/dev/null
    echo "FOTO $i mis.png $(base64 -i /tmp/f.jpg | tr -d '\n')"
  fi
done
cp ~/Library/Logs/DiagnosticReports/SameDay* uit/ 2>/dev/null && for c in uit/SameDay*; do echo "== $c"; grep -oE '"(symbol|reason|type|signal)" ?: ?"[^"]*"' "$c" | head -60; done
exit $fout
