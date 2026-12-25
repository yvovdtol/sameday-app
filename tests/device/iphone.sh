#!/bin/bash
# Installeert de gebouwde app op een iPhone-simulator, speelt het eerste gesprek na en
# herhaalt het daarna vaak in wisselend tempo.
mkdir -p uit; rm -rf uit/*
APP=$(ls -d ios/build/Build/Products/Release-iphonesimulator/*.app | head -1)
UDID=$(xcrun simctl list devices available -j | python3 -c "
import json,re,sys
d=[x for k,v in json.load(sys.stdin)['devices'].items() if 'iOS' in k for x in v if re.fullmatch(r'iPhone \d+', x['name'])]
print(d[-1]['udid'])")
foto() { # foto <nummer> <bestand>: klein in het logboek, in korte regels
  sips -Z 440 -s format jpeg -s formatOptions 35 "$2" --out /tmp/f.jpg >/dev/null 2>&1 || return
  echo "FOTO $1 $(basename "$2" .png)"; base64 -i /tmp/f.jpg | fold -w 1500 | sed 's/^/B64 /'; echo; echo "FOTOEIND"
}
xcrun simctl shutdown all 2>/dev/null
defaults write com.apple.iphonesimulator ConnectHardwareKeyboard -bool false
xcrun simctl boot "$UDID"; xcrun simctl bootstatus "$UDID" -b >/dev/null
xcrun simctl list devices booted
xcrun simctl spawn "$UDID" defaults write -g AppleLanguages -array nl
xcrun simctl spawn "$UDID" defaults write -g AppleLocale nl_NL
opnieuw() { xcrun simctl terminate "$UDID" app.sameday.mobile 2>/dev/null; xcrun simctl uninstall "$UDID" app.sameday.mobile; xcrun simctl keychain "$UDID" reset; xcrun simctl install "$UDID" "$APP"; }
draait() { xcrun simctl spawn "$UDID" launchctl list | grep sameday || echo "APP DRAAIT NIET MEER"; }
fout=0
if [ -n "$RONDES" ]; then
  opnieuw
  maestro --device "$UDID" test --test-output-dir uit/beeld tests/device/eerste-gesprek.yaml || fout=1
  draait
  for p in $(find uit/beeld -name '*.png' | sort); do foto 0 "$p"; done
  [ $fout = 1 ] && [ -z "$HERHAAL" ] && exit 1
fi
opnieuw
if ! maestro --device "$UDID" test -e ALLEEN_START=ja tests/device/eerste-gesprek.yaml; then
  xcrun simctl io "$UDID" screenshot /tmp/m.png >/dev/null 2>&1; foto 0 /tmp/m.png
  maestro --device "$UDID" hierarchy 2>/dev/null | grep -oE '"(accessibilityText|text|title|value|hintText)" : "[^"]+"' | sort -u | head -60
  exit 1
fi
xcrun simctl terminate "$UDID" app.sameday.mobile
DATA=$(xcrun simctl get_app_container "$UDID" app.sameday.mobile data); rm -rf /tmp/begin; cp -a "$DATA" /tmp/begin
for i in $(seq 1 "${HERHAAL:-15}"); do
  xcrun simctl terminate "$UDID" app.sameday.mobile 2>/dev/null; sleep 1
  for m in Documents Library; do rm -rf "$DATA/$m"; cp -a "/tmp/begin/$m" "$DATA/$m"; done
  T=$(( (i % 3) * 400 + 50 )); P=$([ $((i % 2)) = 0 ] && echo ja || echo nee)
  sed "s/'\${TEMPO}'/$T/g" tests/device/herhaal-iphone.yaml > tests/device/ronde.yaml
  if maestro --device "$UDID" test -e PRAAT=$P tests/device/ronde.yaml > /tmp/m.txt 2>&1; then echo "RONDE $i tempo $T praat $P goed"
  else
    fout=1; echo "MIS $i tempo $T praat $P"; grep -vE '^$' /tmp/m.txt | tail -30; draait
    xcrun simctl io "$UDID" screenshot /tmp/m.png >/dev/null 2>&1; foto "$i" /tmp/m.png
  fi
done
for c in $(find ~/Library/Logs/DiagnosticReports -name 'SameDay*' -newer tests/device/iphone.sh 2>/dev/null | head -4); do
  echo "== $c"; grep -oE '"(symbol|reason|type|signal|indicator)" ?: ?"[^"]*"' "$c" | head -70
done
exit $fout
