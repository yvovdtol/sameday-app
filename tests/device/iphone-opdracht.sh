#!/bin/bash
# Wat de iPhone-proef bij Expo nu moet doen (zie .eas/build/toestelproef.yml).
# Vangt de letterlijke foutmelding van de app op.
U=$(xcrun simctl list devices booted | grep -oE '[0-9A-F-]{36}' | head -1)
D=$(xcrun simctl get_app_container "$U" app.sameday.mobile data)
sed "s/'\${TEMPO}'/50/g; s/^- launchApp:.*/- launchApp: { stopApp: false }/" tests/device/herhaal-iphone.yaml > tests/device/ronde.yaml
for i in $(seq 1 14); do
  xcrun simctl terminate "$U" app.sameday.mobile 2>/dev/null; sleep 1
  for m in Documents Library; do rm -rf "$D/$m"; cp -a "/tmp/begin/$m" "$D/$m"; done
  rm -f /tmp/fout.txt
  xcrun simctl launch --stderr=/tmp/fout.txt "$U" app.sameday.mobile -AppleLanguages '(nl)' -AppleLocale nl_NL
  if maestro --device "$U" test -e PRAAT=nee tests/device/ronde.yaml > /tmp/m.txt 2>&1; then echo "RONDE $i goed"
  else echo "MIS $i"; grep -E 'FAILED|crash' /tmp/m.txt; tail -c 1500 /tmp/fout.txt; grep -q "uncaught" /tmp/fout.txt && break; fi
done
