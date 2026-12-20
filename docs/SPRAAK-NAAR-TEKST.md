# Spraak naar tekst – onderzoek en advies

> Status: **gebouwd op 17-12-2026, nog niet op echte toestellen getest.** De eigenaar gaf akkoord. Er is nog geen nieuwe build gemaakt: dat gebeurt pas na akkoord van de eigenaar.
>
> Wat er gebouwd is:
> - `expo-speech-recognition` met de config-plugin in `app.json` (Android: `RECORD_AUDIO`; iOS: uitleg voor microfoon en spraakherkenning, vertaald in `assets/locales/`).
> - `src/services/speech.ts`: alleen herkenning op het toestel (`requiresOnDeviceRecognition: true`), `recordingOptions.persist: false`, geen terugval naar een online dienst. Op Android 13+ wordt gecontroleerd of de taal op het toestel staat.
> - `src/components/SpeakButton.tsx`: klein microfoontje rechtsonder in het antwoordveld, alleen zichtbaar als het toestel dit kan. Toestemming pas bij de eerste tik. De tekst komt in het veld en blijft aan te passen.
> - Privacyverklaring versie 1.3 met een eigen kopje "Antwoorden inspreken" (8 talen).
>
> Nog te testen op echte toestellen: toestemming geven en weigeren, een taal die niet op het toestel staat, vliegtuigmodus (werkt het echt zonder internet), het piepje op Android, en of iOS bij `requiresOnDeviceRecognition` netjes `not-allowed` geeft als het niet kan.
> Datum: 17 december 2026.

## Wat de briefing vraagt
- Tik op een microfoonknop om een antwoord in te spreken.
- Bij voorkeur op het toestel zelf; geen audio bewaren.
- Toestemming voor de microfoon pas bij de eerste tik.
- Privacyteksten en winkelverklaringen nalopen.

## Opties

| Optie | Waar wordt spraak verwerkt? | Kosten | Werk |
|---|---|---|---|
| **A. Spraakherkenning van het toestel, alleen lokaal** (`expo-speech-recognition`, MIT-licentie, versie 58.2.0 hoort bij Expo SDK 58) | iOS: de spraakherkenning van Apple, met *alleen op het toestel* afgedwongen. Android 13+: de spraakherkenning van het toestel met een gedownload taalmodel, ook *alleen op het toestel* afgedwongen. | Geen. Geen account, geen server, geen abonnement. | Nieuwe native module → nieuwe build (EAS) en nieuwe upload naar Google Play. |
| B. Alleen het microfoontje van het toetsenbord | Bij de toetsenbord-app (bijvoorbeeld Gboard of het Apple-toetsenbord); soms op een server van die partij. | Geen. | Niets: werkt nu al. |
| C. Clouddienst (bijvoorbeeld een spraak-API) | Audio gaat naar een externe server. | Betaald per minuut; vraagt een account en een verwerkersovereenkomst. | Veel, en strijdig met local-first. |

## Advies: optie A, strikt lokaal
- **Geen terugval naar internet.**
  - Kan het toestel helemaal geen lokale herkenning, dan toont de app de microfoonknop niet.
  - Staat de taal van het gezin nog niet offline op de telefoon (fout `language-not-supported` of `service-not-allowed` bij het starten), dan blijft de knop staan. De app vraagt Android (13+) om de taal zelf te downloaden (`androidTriggerOfflineModelDownload`, een download van Google zelf; SameDay downloadt niets) en meldt "wordt op je telefoon gezet", "staat klaar" of, als dat niet kan, hoe je de taal er zelf op zet. Nooit terugval op een online dienst.
  - **Taalkeuze voor de herkenning (alle 8 talen):** de app vraagt de telefoon welke talen er zijn (Android: de lokale dienst van Google) en kiest: de app-taal met het land van het gezin als de telefoon die heeft (nl-BE, pt-BR), anders de gewone variant van dezelfde taal (een Engelstalig gezin in Nederland krijgt en-GB, een Turks gezin in Duitsland tr-TR). Geïnstalleerd gaat voor alleen ondersteund. Nooit een andere taal. Getest voor alle 8 talen × 12 landen (`tests/onboarding.test.mts`).
  - **iOS:** meldt iOS `not-allowed` terwijl de microfoon wel mag, dan staat de taal niet op het toestel; de app toont dan de uitleg om de taal toe te voegen in plaats van "geen toestemming".
  - Andere fouten tonen de foutcode van de telefoon klein achter de melding, om testen makkelijker te maken.
  - Gevonden bij de eerste test op een echte Android-telefoon (17-12-2026, versionCode 15): na de tik verdween de knop zonder tekst. De oude controle vooraf vroeg de geïnstalleerde talen aan de standaarddienst in plaats van aan de lokale dienst van Google.
  - Het gezin kan dan gewoon typen of het toetsenbordmicrofoontje gebruiken.
  - Technisch: `requiresOnDeviceRecognition: true`. Vooraf controleren met `supportsOnDeviceRecognition()` en, op Android, met `getSupportedLocales()` (de geïnstalleerde talen).
- **Geen audio bewaren.**
  - `recordingOptions.persist` blijft uit. Alleen de herkende tekst komt in het antwoordveld, waar het gezin hem kan aanpassen voor het opslaan.
- **Toestemming pas bij de eerste tik** op de microfoon. iOS vraagt twee dingen: microfoon en spraakherkenning. Android vraagt alleen de microfoon.
- **Taal volgt de app-taal**: nl-NL, en-GB, de-DE, enzovoort.
- **Beperkingen:**
  - Android 12 en ouder krijgt geen knop, omdat lokale herkenning daar niet betrouwbaar af te dwingen is.
  - Op Android moet het taalmodel soms eerst worden gedownload. De app kan het systeemvenster daarvoor openen; dat downloaden gebeurt door het toestel zelf.
  - Lokale herkenning is soms iets minder nauwkeurig dan herkenning via een server.

## Wat er dan moet veranderen
1. **Pakket en configuratie.**
   - `npx expo install expo-speech-recognition`.
   - Config-plugin in `app.json` met toestemmingsteksten voor de microfoon en de spraakherkenning.
   - Vertaling van die iOS-toestemmingsteksten via `expo.locales`.
2. **App.** Microfoonknop in het antwoordscherm (en bij aanpassen), met een rustige animatie. Tekst in 8 talen.
3. **Privacyverklaring (8 talen).**
   - De microfoon wordt alleen gebruikt na een tik.
   - Spraak wordt op het toestel omgezet in tekst.
   - Er wordt geen audio bewaard of verstuurd.
   - De spraakherkenning van het besturingssysteem valt onder Apple of Google.
   - Status: nog te bevestigen op echte toestellen.
4. **Google Play.**
   - Nieuwe toestemming `RECORD_AUDIO`.
   - In de gegevensveiligheid bekijken of "audio" moet worden opgegeven. Verwerking die alleen op het toestel gebeurt, telt volgens Google niet als verzamelen; dat leggen we vast in `docs/GOOGLE-PLAY.md`.
   - Een nieuwe build vraagt een upload, en die gebeurt alleen na toestemming van de eigenaar.
5. **App Store (later).** Privacylabel en de twee toestemmingsteksten.
6. **Testen.** Op een echte Android-telefoon (13+) en iPhone, in vliegtuigmodus, om te bewijzen dat het lokaal werkt.

## Kosten
- Geen doorlopende kosten.
- Wel een extra build met EAS. Dat valt binnen het huidige gebruik; er is geen nieuw abonnement nodig.
