# Een update veilig uitbrengen

> Stand: 28 december 2026. Voor de app-sessie. De eigenaar geeft akkoord vóór elke build en vóór elke inzending.

## Welke code staat waar
- **App Store 1.0.1 (build 9)**, live sinds 26-12-2026: appcode van commit `b276a73`, in `main` via PR 10. Android gesloten test: versionCode 24, zelfde code (door de eigenaar geplaatst op 25-12-2026). Daarvoor: 1.0 (build 7), commit `96bb1bf`.
- **1.1.0 (testversies, 1-1-2027)**: appcode van commit `0917036` op `claude/project-thread-axc153`, nog niet in `main`. iOS build 10 (TestFlight), Android 25 (`playtest`, gesloten test) en 26 (`production`, alleen de interne test).
- Begin een update altijd vanaf code die `96bb1bf` bevat: `git merge-base --is-ancestor 96bb1bf HEAD`. Zonder die commit verdwijnen het gratis eerste gesprek, de meldingen en het beoordelingsverzoek.
- Een nieuwe versie gaat alleen via de winkels; updates via Expo staan uit in de productiebuild.

## Stappen
1. Bundel kleine verbeteringen. Alleen een fout die gegevens, betalen of openen raakt krijgt een eigen update.
2. Verhoog `version` in `app.json` (1.0 → 1.0.1). Het buildnummer verhoogt EAS zelf.
3. Draai alle controles uit `CLAUDE.md` plus `npm test`.
4. Akkoord van de eigenaar, daarna `eas build --profile production` en uploaden naar TestFlight en de gesloten test.
5. Test op een echt toestel **als update over de vorige versie heen**, niet als schone installatie:
   - alle antwoorden, hoogtepunten en instellingen staan er nog;
   - het abonnement is nog actief en er verschijnt geen abonnementsscherm;
   - er komt precies één melding op het gekozen tijdstip, ook na een herstart van de telefoon.
6. De eigenaar dient in. Kies op iPhone *Phased Release*, dan is een fout nog te stoppen (*Pause*).
7. Merge naar `main` via een pull request en noteer de commit hierboven.

## Android: welk profiel
- **Gesloten test:** altijd `--profile playtest` (zonder betaling). Een `production`-build zet testers achter het abonnementsscherm.
- **Aankoop testen:** `--profile production` naar de *interne* test, met een licentietester.
- **Openbaar:** `--profile production`.

## Gegevens van bestaande gebruikers
- Verander de opslagsleutels (`sameday:data:v1`, `sameday.datakey.v1`) nooit. Nieuwe velden gaan via `src/data/migrate.ts`, met een test die oude gegevens inleest.
- Teruggaan naar een oudere versie kan niet in de winkels. Een fout herstel je met een nieuwe versie.
- **Nieuwe telefoon:** de versleutelingssleutel gaat niet mee. Zonder eigen SameDay-back-up zijn de herinneringen daar niet te openen.
