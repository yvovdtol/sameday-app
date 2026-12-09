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

# Besluiten en publicaties van de workflows (bot-commits) eerst binnenhalen.
git fetch -q origin social-media && git merge --no-edit -q FETCH_HEAD || echo "Kon origin/social-media niet samenvoegen; los dat eerst op." >&2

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

node --input-type=module -e "
import { readFileSync, existsSync } from 'node:fs';
const q = 'social-media/content/queue.json';
if (!existsSync(q)) process.exit(0);
const items = Object.values(JSON.parse(readFileSync(q, 'utf8')).items);
const n = (s) => items.filter((i) => i.status === s).length;
const today = new Date().toISOString().slice(0, 10);
console.log('Wachtrij: ' + n('pending') + ' open, ' + n('approved') + ' goedgekeurd (' + items.filter((i) => i.status === 'approved' && i.date >= today).length + ' dagen vooruit), ' + n('published') + ' gepubliceerd, ' + n('failed') + ' mislukt.');
"
