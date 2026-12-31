#!/bin/bash
# Eerst starten en gesprekken, daarna de gegevens; ook als het eerste deel een fout vindt.
bash tests/device/android.sh; a=$?
bash tests/device/gegevens.sh; b=$?
[ $a = 0 ] && [ $b = 0 ]
