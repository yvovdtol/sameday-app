# Testplan en controle vóór publicatie

> Wat er automatisch getest wordt, en wat een mens nog moet controleren voordat SameDay in de App Store en Google Play komt. Stand: 9 december 2026.

## Automatisch (bij elke push)

| Controle | Commando | Wat het dekt |
|----------|----------|--------------|
| Unittests | `npm test` | Opslag (ook onleesbare gegevens), versleuteling (geen namen of antwoorden leesbaar, oude gegevens overzetten, wijzigingen herkennen, ontbrekende sleutel), privacy-standaarden (delen standaard uit, meldingen zonder namen), vraagkeuze, terugkerende vragen, hoogtepunten, delen (alleen de vraag), zoeken en filters, jaaroverzicht, bijzondere dagen, leeftijdscheck, export, overzetten naar de cloud (met een nep-database), gescheiden testprofiel, inloggen met een code, cloudkopie met offline wachtrij, herstel op een nieuwe telefoon, uitloggen en account verwijderen (met nepdiensten), snelheid bij 7.300 antwoorden |
| Typen | `npx tsc --noEmit` | Hele app |
| Lint | `npx expo lint` | Hele app |
| Vertalingen | `npm run check:i18n` | Elke tekst, vraag, vervolgvraag en feestdag bestaat in alle 8 talen |
| Brand Kit | `npm run brand:check` | `brand/` en `docs/content/` kloppen met de app |
| End-to-end (web) | `npm run test:e2e` (met de webserver aan) | Onboarding, pictogrammen kiezen, beantwoorden en meteen doortypen bij een beurtwissel, duimpjes, hoogtepunten toevoegen en overslaan, herinneringen zoeken, gegevens na herladen, taalwissel, onleesbare opslag |
| Database (lokaal) | `npm run test:db` (voert precies het staging-script uit `supabase/tests/bundle-staging.sh` uit) | Alle migraties `0001`–`0006` (en herhaald), scheiding tussen twee fictieve gezinnen, een buitenstaander en een niet-ingelogde gebruiker: lezen, wijzigen, overnemen en koppelen aan een ander gezin worden geweigerd; accountverwijdering en gezinsverwijdering laten niets achter. Lokaal nagebootst, nog niet op een echt Supabase-project |
| Native bundel | `npx expo export --platform ios --platform android` | De app bundelt voor iOS en Android |

## Handmatig in de browser getest (ontwikkelserver)

Bijzondere dagen, archiveren en terugzetten, leeftijdscheck, inklapbare instellingen, export (JSON en tekst), alle gegevens verwijderen, privacy- en voorwaardenschermen, herinneringen (zoeken, filters, hartjes, aanpassen, vergeten avond), jaaroverzicht en "Een beetje ouder." Back-up maken en terugzetten (ook automatisch in `tests/e2e/backup-flow.cjs`), leeftijdscategorieën in de gezinslid-editor. Steekproef van de nieuwe schermen in Duits, Frans en Turks.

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

## Privacycontrole op een echt Android-toestel (vóór de eerste externe testgezinnen)

Gebruik **de bèta-APK van build `08f7bcae`** (12-12-2026: snellere back-up, kopieer- en mailknop voor de herstelcode, leeftijdscategorieën, teksten versie 1.2). Oudere APK's hebben geen back-upfunctie. Dat is dezelfde releasebuild die testers krijgen: geen ontwikkelversie. Gebruik alleen **fictieve gegevens**. Noteer per stap: geslaagd of niet, met de datum, het toestel en de Android-versie.

Wat statisch al is gecontroleerd in de APK (12-12-2026): updates uit, cloud uit, `allowBackup=false`, back-upregels zonder database en sleutel, geen `AD_ID`, geen Firebase-configuratie, geen Supabase-adres in de bundel. Dat bewijst nog niet wat er op een toestel gebeurt; daarvoor zijn de stappen hieronder.

- [ ] **Bijwerken zonder verlies.**
  - Zet in de bestaande installatie een fictief gezin met een paar antwoorden.
  - Installeer daarna de nieuwe APK eroverheen.
  - Verwacht: Android biedt "Bijwerken" aan, de antwoorden zijn er nog, en op Vandaag verschijnt de kaart "Bijgewerkte voorwaarden" met "Ik ga akkoord". Na de knop verdwijnt de kaart.
  - Let op: een preview-build heeft een testprofiel; kies na de update het eigen profiel.
- [ ] **Oude versies.** Houd per testtoestel bij of de oude versie (van vóór 12-12-2026) is bijgewerkt of verwijderd. Pas dan stopt de update-controle bij Expo.
- [ ] **Akkoord.** Na "Alle gegevens verwijderen" toont het welkomstscherm de tekst met links en de knop "Ik ga akkoord en ga verder". Pas daarna verschijnen "Stel je gezin samen" en het voorbeeldgezin. Beide links openen de juiste tekst in de taal van het toestel.
- [ ] **Netwerkverkeer.**
  - Installeer PCAPdroid (gratis, zonder root) uit Google Play.
  - Kies "alleen app: SameDay" en start de opname.
  - Open de app, beantwoord een vraag, zet een herinnering aan, exporteer en deel een vraag. Sluit de app en open hem opnieuw. Herstart ook het toestel eenmaal.
  - Verwacht: **geen** verbindingen. Ook niet naar `u.expo.dev`, `exp.host`, `*.supabase.co`, `firebaseinstallations.googleapis.com` of `firebaselogging-pa.googleapis.com`. Verbindingen van het deelmenu horen bij de gekozen app.
  - Bewaar een schermafbeelding van de verbindingenlijst (zonder gezinsgegevens).
- [ ] **Versleuteling en sleutel.**
  - Zonder root kan de opslag niet worden ingezien. Controleer het gedrag: na "Alle gegevens verwijderen" begint de app opnieuw; na verwijderen en opnieuw installeren is er geen oud gezin.
  - Optioneel met een computer en `adb`: de releasebuild staat inzien van de opslag niet toe (`run-as` werkt alleen bij debugbuilds). Dat is op zich een goed teken; noteer het.
- [ ] **Logboek (optioneel, met computer).** `adb logcat --pid=$(adb shell pidof app.sameday.mobile)` tijdens gebruik. Verwacht: geen namen, antwoorden of hoogtepunten in de log.
- [ ] **Back-up.** *Instellingen → Google → Back-up → Nu back-up maken*. Verwijder de app, installeer opnieuw: er komt geen gezin terug.
- [ ] **Overzetten naar een ander toestel (als er een tweede Android-toestel is).** Na overzetten met de Android-overzetfunctie: geen gezin in SameDay. Een ingeplande herinnering mag meekomen.
- [ ] **Tijdelijke bestanden.** Deel een vraag als afbeelding en maak een export. Controleer na "Alle gegevens verwijderen" in *Bestanden* dat er in de map van de app geen `sameday-*.json`, `sameday-*.txt` of `ReactNative-snapshot-image*` meer staat. Wat via het deelmenu naar een andere app ging, blijft daar.
- [x] **Back-up en herstel van SameDay (nieuw, build van 12-12-2026 of later).** *Getest door de eigenaar op 12-12-2026 op een Android-telefoon met build `6e9612f0` en fictieve gegevens: bijwerken over de vorige APK, back-up gemaakt (ongeveer 10 seconden tot het deelmenu), code gemaild, alles gewist, teruggezet via het welkomstscherm: alles terug. Verkeerde code op het toestel: te korte code en een code met één ander teken worden geweigerd met de juiste melding; gegevens bleven staan. Nog niet getest op het toestel: beschadigd bestand, onderbreken, Android ↔ iOS.*
  - Maak een back-up, bewaar die in Drive of *Bestanden*. Noteer hoe lang het maken duurt (de sleutelafleiding is bewust traag; verwacht enkele seconden).
  - Wis alle gegevens en zet de back-up terug via het welkomstscherm. Controleer gezinsleden, antwoorden, hoogtepunten, bijzondere dagen en instellingen.
  - Probeer een verkeerde code en een beschadigd bestand: de app meldt dat en wijzigt niets.
  - Sluit de app geforceerd tijdens het terugzetten (lastig te timen; optioneel): bij de volgende start zijn de oude of de nieuwe gegevens er helemaal, niet half.
  - **Android ↔ iOS:** zodra er een iOS-build is, een back-up van Android op iOS terugzetten en omgekeerd.
  - Zet de maandelijkse herinnering aan en controleer in de systeeminstellingen dat er een melding gepland staat (zonder namen).
- [ ] **Automatisch invullen.** Tik in een antwoordveld: Android biedt geen opgeslagen gegevens aan en vraagt na het opslaan niet om de tekst te bewaren.
- [ ] **Toetsenbord.** Noteer welk toetsenbord het toestel gebruikt (bijv. Gboard, Samsung) en of "Persoonlijke resultaten" of cloud-spraak aan staat. Dat valt buiten SameDay, maar hoort in de testnotities.
- [ ] **Verwijderen.**
  - Verwijder één antwoord (leegmaken) en één gezinslid (eerst archiveren, dan definitief verwijderen). Controleer dat ze ook in een nieuwe export ontbreken.
  - Doe daarna "Alle gegevens verwijderen" en controleer dat de app opnieuw begint, met de akkoordknop.
- [ ] **Licenties.** *Instellingen → Licenties* opent en toont de lijst en de teksten.

Uitkomsten noteren in `docs/WIJZIGINGEN.md`. Pas in de privacyverklaring alleen aan wat dan echt bewezen is, en haal "nog te bevestigen" alleen weg bij wat getest is.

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

## Wat Expo Go niet (volledig) kan testen

De preview draait in Expo Go. Daarin zitten alleen de standaardmodules van Expo, met het icoon en de instellingen van Expo Go zelf. Een eigen app-build (`eas build --profile preview`) is nodig voor:

| Onderdeel | In Expo Go | Waarom een eigen build |
|-----------|------------|------------------------|
| App-icoon, naam, opstartscherm | Toont Expo Go | Alleen in een eigen build zie je het SameDay-icoon en -opstartscherm |
| Meldingen | Lokale meldingen werken | Eigen meldingskleur en -kanaal (`app.json`), en het gedrag na het herstarten van de telefoon, zijn alleen echt te testen in een eigen build. Pushmeldingen werken niet in Expo Go (Android) |
| Links naar de app (`sameday://`) | Niet betrouwbaar | Het eigen schema bestaat alleen in een eigen build |
| Inloggen met Apple/Google (later) | Niet mogelijk | Vereist een eigen build en bundle-ID |
| Opslag van sessietokens in de Keychain | Werkt, maar in de ruimte van Expo Go | Echte isolatie alleen in een eigen build |
| Gegevensbehoud | Gedeeld met Expo Go; verwijderen van Expo Go wist alles | Een eigen build heeft eigen opslag |
| Prestaties | Ontwikkelmodus, trager | Productiebuild is representatief |
| Versleutelde opslag | Werkt (Keychain/Keystore van Expo Go) | Eigen sleutel per app pas in een eigen build; Android zonder app-back-up (`allowBackup: false`) alleen in een eigen build |

## Cloudtest op staging (2026-12-10, iPhone, Expo Go, testprofiel)

Alleen met het fictieve voorbeeldgezin in het testprofiel.

| Test | Resultaat |
|------|-----------|
| Inloggen met e-mailcode (eigen SMTP via Gmail) | ✅ |
| Cloudkopie maken en teruglezen ter controle | ✅ (na herstel van een dubbelzinnige koppeling answers–entries) |
| Wijziging gaat automatisch mee | ✅ |
| Offline: wijziging wacht, wordt later verstuurd | ✅ |
| Account verwijderen: account en cloudgezin weg, telefoon houdt gegevens | ✅ |
| Herstel op een leeg toestel (testprofiel gewist, gezin teruggezet) | ✅ |
| Twee telefoons tegelijk (medeouder) | ⛔ nog niet gebouwd |

## Bèta met testgezinnen (voorbereiding)

1. **Vóór de bèta:**
   - de controlelijst hierboven;
   - de databasecontrole in `docs/PRIVACY-EN-JURIDISCH.md`;
   - de conceptteksten juridisch laten nakijken. Een bèta met echte gezinsgegevens valt ook onder de AVG.
2. **Builds:**
   - `eas build --profile preview --platform all` maakt een interne build (`preview`-kanaal);
   - iOS via TestFlight vraagt een Apple Developer-account (€ 99/jaar), Android via interne tests in Google Play (eenmalig $ 25).
   - Android kan eerst zonder Google Play-account: de `preview`-build is een APK die testers via een link van EAS installeren (het gratis EAS-plan heeft een beperkt aantal builds per maand).
   - **Testers buiten het team krijgen de `beta`-build:** `eas build --profile beta --platform android`. Die gebruikt de lege EAS-omgeving `production` en zet `EXPO_PUBLIC_CLOUD_OFF=1`: geen testprofiel, geen account, geen cloud. Alles blijft op de telefoon van het gezin. Updates voor deze build altijd met `--channel beta --environment production` en `EXPO_PUBLIC_CLOUD_OFF=1`.
   - **Google Play (gesloten test):** `eas build --profile production --platform android` (AAB, zonder cloud). Draaiboek, store-teksten en vragenlijsten: `docs/GOOGLE-PLAY.md`.
   - De `preview`-build (met testprofiel en staging-cloud) is alleen voor de eigenaar en het team, met fictieve gegevens.
   - Android waarschuwt bij elke APK buiten de Play Store; via interne tests in Google Play verdwijnen die meldingen.
   - Voor iOS is ook een interne build alleen mogelijk met een betaald Apple Developer-account; er wordt niets aangeschaft zonder toestemming van de eigenaar.
   - Bij de eerste iOS-upload vraagt Apple naar exportregels voor versleuteling. De app versleutelt alleen eigen gegevens op het toestel met een standaardalgoritme; laat het antwoord (en of `ITSAppUsesNonExemptEncryption` in `app.json` op `false` mag) bevestigen voordat het wordt ingevuld.
3. **Testgezinnen:**
   - 5–10 gezinnen met verschillende samenstellingen, leeftijden en talen;
   - een korte uitleg, een feedbackkanaal (bijvoorbeeld een formulier) en de afspraak dat het een testversie is.
4. **Ontwikkeltest uit:** de bèta- en productiebuilds zonder `EXPO_PUBLIC_DEV_TOOLS`.
5. **Updates:** kleine fixes via `eas update` op het kanaal van de build; nieuwe native modules vragen een nieuwe build.
