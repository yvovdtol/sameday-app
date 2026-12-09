#!/usr/bin/env bash
# Start van elke werksessie van de Social Media Manager:
# branch controleren, huisstijl ophalen, wijzigingen tonen, content valideren en verouderde beelden melden.
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

BRANCH="$(git branch --show-current)"
if [ "$BRANCH" != "social-media" ]; then
  echo "Let op: je staat op '$BRANCH', niet op 'social-media'. Stop en vraag het aan de eigenaar." >&2
  exit 1
fi

bash social-media/sync-brand.sh

echo
echo "== Nieuwste regels uit docs/WIJZIGINGEN.md =="
awk '/^## /{n++} n>=1 && n<=2' docs/WIJZIGINGEN.md

echo
node social-media/generator/validate.mjs

node --input-type=module -e "
import { readFileSync, existsSync } from 'node:fs';
import { brandFingerprint } from './social-media/generator/brand.mjs';
const m = 'social-media/output/manifest.json';
if (!existsSync(m)) { console.log('Nog geen output: draai node social-media/generator/render.mjs all'); process.exit(0); }
const old = JSON.parse(readFileSync(m, 'utf8')).brand;
console.log(old === brandFingerprint()
  ? 'Beelden zijn gemaakt met de actuele Brand Kit.'
  : 'Brand Kit of vragen zijn veranderd sinds de laatste render: draai node social-media/generator/render.mjs all');
"
