#!/usr/bin/env bash
# Haalt de actuele huisstijl, vragen en documentatie op door de app-branch
# samen te voegen met de huidige (social-media) branch.
#
# Conflictvrij zolang deze branch alleen social-media/ wijzigt.
# Gebruik:  bash social-media/sync-brand.sh            (branch uit collaboration.json)
#           SAMEDAY_APP_BRANCH=main bash social-media/sync-brand.sh
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

APP_BRANCH="${SAMEDAY_APP_BRANCH:-$(node -e "console.log(require('./collaboration.json').sessions.app.branch)")}"
CURRENT="$(git branch --show-current)"
if [ "$CURRENT" = "$APP_BRANCH" ]; then
  echo "Je staat op de app-branch ($APP_BRANCH); niets te doen." && exit 0
fi

echo "Huisstijl ophalen van origin/$APP_BRANCH naar $CURRENT ..."
for i in 1 2 3 4; do git fetch origin "$APP_BRANCH" && break; sleep $((i * 2)); done
BEFORE="$(git rev-parse HEAD)"
git merge --no-edit FETCH_HEAD

echo
echo "Gewijzigd in brand/ en docs/ sinds de vorige stand:"
git diff --stat "$BEFORE" HEAD -- brand docs CLAUDE.md collaboration.json || true
echo
echo "Lees nu docs/WIJZIGINGEN.md (nieuwste bovenaan)."
