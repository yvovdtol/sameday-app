import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { assertMetaAllowed, META_FREEZE } from '../generator/publish.mjs';

// Zolang de Meta-stop geldt, moet elke echte aanroep geweigerd worden (er wordt hier niets verstuurd).
test('Meta-stop blokkeert aanroepen zolang meta-freeze.json bestaat', () => {
  if (!existsSync(META_FREEZE)) return; // opgeheven door de eigenaar: niets te testen
  assert.throws(() => assertMetaAllowed(), /Meta-stop actief/);
});
