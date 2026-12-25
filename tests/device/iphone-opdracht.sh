#!/bin/bash
# Wat de iPhone-proef bij Expo nu moet doen (zie .eas/build/toestelproef.yml).
python3 tests/device/iphone-rapport.py 3
U=$(xcrun simctl list devices booted | grep -oE '[0-9A-F-]{36}' | head -1)
xcrun simctl spawn "$U" log show --last 25m --style compact --predicate 'process == "SameDay" AND (messageType == error OR messageType == fault OR subsystem == "com.facebook.react.log")' 2>/dev/null | grep -vE 'CFNetwork|TCC|CoreData|RunningBoard|BackBoard' | tail -40 | cut -c1-500
