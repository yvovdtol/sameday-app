# Testplan en controle vóór publicatie

> Wat er automatisch getest wordt, en wat een mens nog moet controleren voordat SameDay in de App Store en Google Play komt. Stand: 9 december 2026.

## Automatisch (bij elke push)

| Controle | Commando | Wat het dekt |
|----------|----------|--------------|
| Unittests | `npm test` | Vraagkeuze, terugkerende vragen, hoogtepunten, delen (alleen de vraag), zoeken en filters, jaaroverzicht, bijzondere dagen, leeftijdscheck, export, overzetten naar de cloud (met een nep-database), snelheid bij 7.300 antwoorden |
| Typen | `npx tsc --noEmit` | Hele app |
| Lint | `npx expo lint` | Hele app |
| Vertalingen | `npm run check:i18n` | Elke tekst, vraag, vervolgvraag en feestdag bestaat in alle 8 talen |
| Brand Kit | `npm run brand:check` | `brand/` en `docs/content/` kloppen met de app |
| End-to-end (web) | `npm run test:e2e` (met de webserver aan) | Onboarding, pictogrammen kiezen, beantwoorden en meteen doortypen bij een beurtwissel, duimpjes, hoogtepunten toevoegen en overslaan, herinneringen zoeken, gegevens na herladen, taalwissel, onleesbare opslag |
| Native bundel | `npx expo export --platform ios --platform android` | De app bundelt voor iOS en Android |

## Handmatig in de browser getest (ontwikkelserver)

Bijzondere dagen, archiveren en terugzetten, leeftijdscheck, inklapbare instellingen, export (JSON en tekst), alle gegevens verwijderen, privacy- en voorwaardenschermen, herinneringen (zoeken, filters, hartjes, aanpassen, vergeten avond), jaaroverzicht en "Een beetje ouder." Steekproef van de nieuwe schermen in Duits, Frans en Turks.

## Nog te doen op echte toestellen

Nog niets hiervan is op een echte telefoon getest. Gebruik de preview in Expo Go, en daarna een development build.

- [ ] **Meldingen (iOS en Android):**
  - toestemming vragen;
  - melding op de gekozen tijd en alleen op vraagdagen;
  - uitzetten stopt alle meldingen;
  - tijdzone wisselen en zomer- of wintertijd;
  - Android 13+ en exacte alarmen.
- [ ] **Export:** het deelmenu opent, het bestand opslaan in Bestanden of Drive werkt, en de tekst is leesbaar.
- [ ] **Deelkaart (9:16):** in Instagram Stories en WhatsApp-status.
- [ ] **Schermen:** kleine (iPhone SE) en grote telefoons, Android met knoppen- en gebarennavigatie, en grote tekst (toegankelijkheid).
- [ ] **"Beweging verminderen"** aan: geen animaties bij "Een beetje ouder." en de overgangen.
- [ ] **Alle 8 talen:**
  - door een moedertaalspreker nalezen (toon: warm, eenvoudig, geen druk);
  - lange woorden in knoppen en tabbalk, bijvoorbeeld "Einstellungen" in de tabbalk wordt afgekapt.

## Nog te bouwen of te controleren vóór publicatie

- [ ] **Account en cloud:**
  - inloggen voor ouders;
  - synchronisatie met een offline wachtrij;
  - herstel op een nieuw toestel;
  - `migrateLocalToCloud` koppelen en testen op een staging-project;
  - account verwijderen.
- [ ] **Supabase:**
  - migraties `0001`–`0005` op staging uitvoeren;
  - RLS testen met twee gezinnen: het ene gezin mag het andere nooit zien;
  - controleren dat één gezinslid met herinneringen niet te verwijderen is, en het hele gezin wel.
- [ ] **Juridisch:**
  - privacyverklaring en voorwaarden laten controleren (AVG, gegevens van kinderen);
  - verantwoordelijke en contactgegevens invullen;
  - het "Concept"-label pas daarna weghalen.
- [ ] **Anonieme vraagstatistiek:**
  - misbruik- en juridische controle;
  - pas daarna aanzetten.
- [ ] **Store:**
  - privacy-labels (App Store) en het Data safety-formulier (Google Play) invullen op basis van wat de app dan echt doet;
  - leeftijdsclassificatie;
  - screenshots zonder echte gezinsgegevens.
- [ ] **Downloadlink:** pas na publicatie in `src/config/links.ts`.
- [ ] **Ontwikkeltest:** controleren dat `EXPO_PUBLIC_DEV_TOOLS` niet in de productiebuild staat, zodat de tijdreis-kaart niet in de publieke app zit.
