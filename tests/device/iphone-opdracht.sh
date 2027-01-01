#!/bin/bash
# Wat de iPhone-proef bij Expo nu moet doen (zie .eas/build/toestelproef.yml).
# Geslaagd? Dan stopt de proef; anders blijft hij wachten op een volgende opdracht.
HERHAAL=10 bash tests/device/iphone.sh && touch /tmp/stop
