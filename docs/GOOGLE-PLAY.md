# Google Play: gesloten test

> Stand: 14 december 2026, avond. **Gesloten test (Alpha) goedgekeurd door Google en beschikbaar voor testers**: release `6 (1.0.0)`, landen Nederland en België, testers via de Google Groep, feedback naar sameday.familyapp@gmail.com. Nog niets openbaar gepubliceerd. Privacyverklaring en voorwaarden versie 1.2 staan online. **18 december: versionCode 18 door Google goedgekeurd en beschikbaar in de gesloten test (Alpha)**, ter vervanging van 15. Nog te testen op een echt toestel: inspreken (ook offline en in het Engels) en de dagelijkse herinnering. Nieuwste app-bundel: **versionCode 18** (versionCode 17 mislukt door geheugentekort en bestaat niet) (17 december, lokaal gebouwd, zelfde sleutel en rechten als 15): inspreken laat de microfoon staan, laat de telefoon de taal downloaden als die ontbreekt en kiest voor alle 8 talen een herkenningstaal die de telefoon heeft. VersionCode 16 (zonder die taalkeuze) niet uploaden. Daarvoor: **17 december: release `15 (1.0.0)` door de eigenaar geüpload naar de gesloten test (Alpha) en ter beoordeling ingediend**, met release-opmerkingen in en-US en nl-NL; versionCode 14 niet opgenomen. Productie ongewijzigd. Nieuwste app-bundel (AAB): **versionCode 15** (17 december, lokaal gebouwd): gelijk aan versionCode 14, maar met de microfoon als optioneel (`uses-feature android.hardware.microphone required=false`, plugin `plugins/withOptionalMicrophone.js`). Bij versionCode 14 meldde Play Console dat 16 toestellen zonder microfoon afvielen; versionCode 14 daarom niet indienen. Daarvoor: **versionCode 14** (17 december, lokaal gebouwd met `eas build --local` omdat het gratis EAS-buildtegoed tot 1 januari op is; ondertekend met dezelfde uploadsleutel uit EAS, SHA-256 `F2:6D:C7:9D:…:33:FA:9E:43`, gelijk aan versionCode 9). Inhoud: nieuwe onboarding, uitleg in kleine stukjes, antwoorden inspreken, privacyverklaring 1.3 en de kortere uitleg bij hoogtepunten. Gecontroleerd met bundletool: pakket `app.sameday.mobile`, versie 1.0.0, rechten gelijk aan versionCode 9, dus ten opzichte van versionCode 8 alleen `RECORD_AUDIO` erbij. VersionCodes 10 t/m 13 zijn verbruikt door mislukte bouwpogingen en bestaan niet. Ook niet uploaden: build `d957ae25` (versionCode 9), vervangen door versionCode 14. Vorige AAB: `adced6d9` (versionCode 8, 14 december: lettertype Lora, gast aan tafel, geen voorbeeldgezin). De eerste release was `50bf8228` (versionCode 6). Build `d69d5159` (versionCode 7) is afgebroken en bestaat niet. Oudere builds (`69e3ebfd`, `98e0c105`, `73ead66a`) niet meer gebruiken. Statisch gecontroleerd: dezelfde rechten als de bèta-APK (`BIND_JOB_SERVICE` en `DUMP` staan er alleen als bescherming op diensten van Android-bibliotheken, niet als gevraagde rechten). Dit draaiboek hoort bij de bèta met testgezinnen (`docs/TESTPLAN.md` → "Bèta").
> Teksten over privacy en de antwoorden op de vragenlijsten zijn **concepten**. Laat ze nakijken voordat je ze invult (zie `docs/PRIVACY-EN-JURIDISCH.md`).

## 1. Wat in de app al klaar is

| Onderdeel | Stand |
|-----------|-------|
| Pakketnaam | `app.sameday.mobile`. Kan na de eerste upload nooit meer veranderen |
| Build voor Google Play | `eas build --profile production --platform android` maakt een app-bundel (AAB) |
| Inhoud van die build | EAS-omgeving `production` (geen variabelen), `EXPO_PUBLIC_CLOUD_OFF=1` en `SAMEDAY_UPDATES=off`: geen testprofiel, geen account, geen cloud en geen update-controle bij Expo. Gezinsgegevens blijven op de telefoon. Nieuwe versies gaan alleen via Google Play |
| Versienummers | Het versienummer voor Google (`versionCode`) beheert EAS en verhoogt het bij elke build (`autoIncrement`). De getoonde versie staat in `app.json` (`1.0.0`) |
| Ondertekening | De uploadsleutel staat bij Expo (EAS-credentials). Google Play beheert de definitieve sleutel (*Play App Signing*) |
| Android-rechten | Zie §8. Over: internet, netwerkstatus, meldingen (`POST_NOTIFICATIONS`), meldingen na herstart (`RECEIVE_BOOT_COMPLETED`), trillen en `WAKE_LOCK`. Geblokkeerd in `app.json`: `SYSTEM_ALERT_WINDOW`, oude opslagrechten, biometrie, badge-rechten van launchers, `c2dm.RECEIVE` (push) en de install-referrer van Google Play |
| Back-up van Android | Uit (`allowBackup: false`) |
| Uploaden | `eas.json` → `submit.production.android`: spoor `alpha` (= gesloten test), status `draft` |
| Afbeeldingen | `store/google-play/`: pictogram 512×512, banner 1024×500 (nl, en), 5 telefoonschermen 1080×1920 (nl, en), allemaal met het fictieve voorbeeldgezin. Ververst op 12-12-2026 (leeftijdscategorieën). Opnieuw maken: `node scripts/store/google-play.cjs` (met de webpreview aan) |

**De link van de gesloten test komt nooit in `src/config/links.ts`.** Die link is alleen voor testers. De Social Media Manager plaatst wat daar staat publiekelijk.

## 2. Stappen voor de eigenaar in de Play Console

We doen dit samen, één handeling per keer.

1. **Ontwikkelaarsaccount.**
   - ✅ Persoonlijk account aangemaakt en betaald door de eigenaar (12-12-2026).
   - ✅ Identiteit geverifieerd door Google (14-12-2026).
2. **App aanmaken.**
   - Naam *SameDay*.
   - Standaardtaal Engels (en-US), besluit eigenaar 14-12-2026: dat is de reservetaal voor iedereen zonder eigen vertaling. Nederlands (nl-NL) komt erbij als vertaling van de store-vermelding.
   - Soort: app. Gratis.
   - ✅ Aangemaakt op 14-12-2026, pakketnaam `app.sameday.mobile`.
3. **Privacyverklaring online.** ✅ Sinds 12-12-2026: https://yvovdtol.github.io/sameday-app/privacy/ (voorwaarden: …/terms/).
   - Google vraagt een openbare URL.
   - De pagina staat klaar in `site/privacy/` en wordt gemaakt uit de teksten in de app (`npm run site:build`).
   - **Online zetten:** de workflow `.github/workflows/pages.yml` publiceert `site/` via GitHub Pages vanaf `main`.
     - Eenmalig instellen: *Settings → Pages → Source: GitHub Actions*.
     - De adressen worden dan `https://yvovdtol.github.io/sameday-app/privacy/` en `https://yvovdtol.github.io/sameday-app/terms/`. Een eigen domein kan later.
     - Alle links op de pagina's (taalkeuze, naar de voorwaarden, het lettertype) worden lokaal gecontroleerd. Na publicatie controleer je ze één keer online.
   - **Stand:** versie 1.2 (concept), online via GitHub Pages vanaf `main`; door de eigenaar gecontroleerd in de browser.
   - Het label "concept" blijft staan tot de open punten in `docs/PRIVACY-VERWERKINGEN.md` zijn opgelost. Presenteer de tekst niet als juridisch goedgekeurd.
4. **App-inhoud** (menu *Beleid → App-inhoud*). Conceptantwoorden staan in §4:
   - privacyverklaring;
   - advertenties;
   - toegang tot de app;
   - inhoudsclassificatie;
   - doelgroep;
   - gegevensveiligheid;
   - overheids-, financiële en gezondheidsapp: nee.
   - ✅ Ingevuld op 14-12-2026. Uitkomsten: geen advertenties; toegang zonder inloggegevens; classificatie PEGI 3 / IARC 3+; doelgroep 18 jaar en ouder; gegevensveiligheid: geen gegevens verzameld of gedeeld; advertentie-ID: nee (geen `AD_ID`-recht in de AAB).
5. **Store-vermelding.**
   - De teksten staan in §3.
   - De afbeeldingen staan in `store/google-play/`.
   - Contactadres: sameday.familyapp@gmail.com.
   - ✅ Engelse vermelding (en-US) ingevuld op 14-12-2026: pictogram, banner en 5 telefoonschermen; categorie Ouderschap; AI-onderdelen niet gelabeld.
   - **Nog te doen:** Nederlandse vertaling (nl-NL) van de vermelding toevoegen (*Winkelvermelding → Vertalingen beheren*). Overgeslagen op 14-12-2026 omdat de knop niet te vinden was.
6. **Landen.** Beperk de gesloten test en de eerste release tot Nederland, of hooguit de EU-landen (*Testen → Gesloten testen → Landen/regio's*, later *Productie → Landen/regio's*). Andere rechtsgebieden (Turkije, Brazilië, VS) zijn juridisch nog niet beoordeeld. De app blijft wel 8 talen hebben.
   - ✅ Gesloten test: Nederland en België (14-12-2026).
7. **Testers.**
   - ✅ Google Groep *SameDay-testers* (`sameday-testers@googlegroups.com`) aangemaakt door de eigenaar (13-12-2026). In de Play Console bij de gesloten test invullen onder *Testers → Google Groepen*. Instellingen: leden alleen zichtbaar voor beheerders, aanmelden op verzoek.
   - ✅ Groep ingevuld bij de gesloten test, feedbackadres sameday.familyapp@gmail.com (14-12-2026).
   - Testers hebben een Google-account nodig.
8. **Eerste build uploaden** (eenmalig met de hand; Google eist dat).
   - Ik maak de AAB via EAS.
   - Jij downloadt hem op expo.dev en uploadt hem bij *Testen → Gesloten testen → Release maken*.
   - ✅ AAB `50bf8228` geüpload als release `6 (1.0.0)` in *Gesloten test – Alpha* (14-12-2026), Play App Signing aan.
9. **Ter beoordeling indienen.**
   - Na goedkeuring (meestal enkele dagen) krijg je een aanmeldlink voor testers.
   - ✅ 14 wijzigingen ingediend op 14-12-2026, rond 19:00.
   - ✅ Goedgekeurd door Google: de gesloten test staat in de Play Store voor testers (melding eigenaar). Volgende stap: aanmeldlink delen en testers werven.
   - ✅ Tweede release `8 (1.0.0)` (AAB `adced6d9`) geüpload en ingediend ter beoordeling op 14-12-2026, rond 21:40. Goedgekeurd en vrijgegeven voor testers op 14-12-2026 om 22:07.
10. **Daarna automatisch.**
   - Voor `eas submit` is een sleutel van een Google-serviceaccount nodig.
   - Die upload je zelf op expo.dev (*Credentials*). Nooit in de repository en nooit in de chat.

### Regels van Google voor nieuwe persoonlijke accounts

- **Besluit eigenaar (13-12-2026):** direct de gesloten test, geen interne test vooraf. Werf meer dan 12 testers (advies: 15 à 20), zodat uitvallers de 14 dagen niet in gevaar brengen. Vraag gezinnen nu al of ze meedoen, zodat ze zich op de dag van goedkeuring kunnen aanmelden.

- Je mag pas officieel publiceren als een gesloten test **minstens 12 testers** heeft die **14 dagen achter elkaar** zijn aangemeld.
- Daarna vraagt Google naar de test, bijvoorbeeld wat je met de feedback hebt gedaan. Houd dus bij wat testers melden en wat er veranderde.

## 3. Store-teksten (concept)

Beschrijf alleen functies die in `docs/APP-FUNCTIONALITEITEN.md` als ✅ staan. Noem geen versleuteling, cloud of accounts.

### Voor de openbare versie (akkoord 28-12-2026)

In te vullen bij de productieaanvraag; de testteksten hieronder blijven tot dan staan. Afbeeldingen: `store/google-play/phone-…` met een zin erboven.

#### Nederlands

- **Korte beschrijving:** Elke dag één vraag aan tafel. Bewaar wat je gezin zegt, jaar na jaar.
- **Volledige beschrijving:**

```text
SameDay brengt op elke vraagdag één vraag op tafel, voor het hele gezin. Iedereen geeft antwoord, om de beurt. Wat jullie zeggen, bewaart SameDay.

Een halfjaar of een jaar later komt een vraag soms terug. Eerst antwoordt iedereen opnieuw. Daarna zie je de antwoorden van toen naast die van nu. Same table. Same question. A little older.

• 1000 vragen in 14 categorieën, met een eenvoudiger versie voor jonge kinderen
• Vragen rond feestdagen, de seizoenen en jullie eigen bijzondere dagen
• Elke vraagdag begint iemand anders
• Vervolgvragen als je nog even wilt doorpraten
• Hoogtepunten van de dag, los van de vraag
• Herinneringen met zoeken, filters, favorieten en "Op deze dag"
• Jullie jaar in woorden: een rustig jaaroverzicht
• Zelf kiezen op welke dagen er een vraag is
• In 8 talen

Geen account nodig. Geen streaks, punten of advertenties.

Abonnement: voor nieuwe vragen en antwoorden is een abonnement nodig. Nieuwe abonnees krijgen de eerste 14 dagen gratis, daarna een maandprijs die je in de app ziet voordat je bevestigt. Het abonnement verlengt automatisch, tot je het uiterlijk 24 uur voor het einde van de periode opzegt in je abonnementen in Google Play. Jullie herinneringen blijven ook zonder abonnement te bekijken en te exporteren.

Voorwaarden: https://yvovdtol.github.io/sameday-app/terms/
Privacy: https://yvovdtol.github.io/sameday-app/privacy/
```

#### English

- **Korte beschrijving:** One question at the dinner table. Keep your family's answers, year after year.
- **Volledige beschrijving:**

```text
SameDay brings one question to the table on each question day, for the whole family. Everyone answers, one at a time. SameDay keeps what you say.

Six months or a year later, some questions come back. First everyone answers again. Then you see the answers from back then next to today's. Same table. Same question. A little older.

• 1000 questions in 14 categories, with a simpler version for young children
• Questions around holidays, the seasons and your own special days
• A different person starts each question day
• Follow-up questions when you want to keep talking
• Highlights of the day, separate from the question
• Memories with search, filters, favourites and "On this day"
• Your year in words: a calm look back
• Choose which days have a question
• In 8 languages

No account needed. No streaks, points or ads.

Subscription: new questions and answers need a subscription. New subscribers get the first 14 days free, then a monthly price, shown in the app before you subscribe. The subscription renews automatically unless you cancel it in your Google Play subscriptions at least 24 hours before the end of the period. Your memories can still be viewed and exported without a subscription.

Terms: https://yvovdtol.github.io/sameday-app/terms/
Privacy: https://yvovdtol.github.io/sameday-app/privacy/
```

### Testversie

#### Nederlands

- **Naam:** SameDay
- **Korte beschrijving** (max. 80 tekens): Elke dag één vraag aan tafel. Bewaar wat je gezin zegt, jaar na jaar.
- **Volledige beschrijving:**

> SameDay brengt elke vraagdag één vraag op tafel, voor het hele gezin. Iedereen geeft antwoord, om de beurt. Wat jullie zeggen, bewaart SameDay.
>
> Een jaar later komt dezelfde vraag terug. Eerst antwoordt iedereen opnieuw. Daarna zie je de antwoorden van toen naast die van nu. Same table. Same question. A little older.
>
> • 101 vragen in 16 categorieën, met een eenvoudiger versie voor jonge kinderen
> • Elke vraagdag begint iemand anders
> • Vervolgvragen als je nog even wilt doorpraten
> • Hoogtepunten van de dag, los van de vraag
> • Herinneringen met zoeken, filters, favorieten en "Op deze dag"
> • Jullie jaar in woorden: een rustig jaaroverzicht
> • Vragen rond feestdagen en jullie eigen bijzondere dagen
> • In 8 talen
>
> Geen account nodig. Geen streaks, punten of advertenties.
>
> Dit is een testversie. Laat ons weten wat je opvalt.

#### English

- **Name:** SameDay
- **Short description:** One question at the table each day. Keep what your family says, year by year.
- **Full description:**

> SameDay brings one question to the table on each question day, for the whole family. Everyone answers, one at a time. SameDay keeps what you say.
>
> A year later the same question comes back. First everyone answers again. Then you see the answers from back then next to today's. Same table. Same question. A little older.
>
> • 101 questions in 16 categories, with a simpler version for young children
> • A different person starts each question day
> • Follow-up questions when you want to keep talking
> • Highlights of the day, separate from the question
> • Memories with search, filters, favourites and "On this day"
> • Your year in words: a calm look back
> • Questions around holidays and your own special days
> • In 8 languages
>
> No account needed. No streaks, points or ads.
>
> This is a test version. Let us know what you notice.

## 4. Vragenlijsten (concept, laten controleren)

| Vragenlijst | Conceptantwoord | Toelichting |
|-------------|-----------------|-------------|
| Advertenties | Nee | |
| Toegang tot de app | Alle functies zijn beschikbaar zonder inloggen | De bèta heeft geen account |
| Doelgroep | **Besluit eigenaar (12-12-2026): gemengde doelgroep** (volwassenen plus kinderleeftijden; het gezinsbeleid *Families* geldt). Oorspronkelijk advies: kies de leeftijdsgroepen waarvoor de app echt bedoeld is. Kinderen doen mee aan tafel (vragen vanaf 4 jaar), dus de eerlijkste keuze is een gemengde doelgroep: volwassenen plus de kinderleeftijden. Dan geldt het gezinsbeleid (*Families*). Zie §6 | Kies je alleen 18+, dan moet de app en de winkeltekst duidelijk niet op kinderen gericht zijn. Door de vormgeving en de kindervragen is de kans groot dat Google dat anders ziet |
| Inhoudsclassificatie (IARC) | Geen geweld, seks, grof taalgebruik, gokken of drugs. Gebruikers kunnen binnen de app geen contact met elkaar hebben. Delen gaat alleen via het deelmenu van de telefoon, en alleen de vraag | |
| Gegevensveiligheid: gegevens van het gezin | Niet verzameld: ze verlaten de telefoon niet | Geldt voor de build zonder cloud. Zodra de cloud aangaat, moet dit formulier opnieuw |
| Gegevensveiligheid: app-updates | Niet van toepassing: de build voor Google Play vraagt niet bij Expo naar updates (`SAMEDAY_UPDATES=off`; in de bèta-APK gecontroleerd: `expo.modules.updates.ENABLED=false`) | Nog niet gemeten met netwerkverkeer op een echt toestel. Doe dat vóór je het formulier indient |
| Gegevensveiligheid: samenvatting | Voorstel: *Er worden geen gebruikersgegevens verzameld of gedeeld*. **Laten controleren** | Google telt gegevens die alleen op het toestel blijven niet als verzameld. Wat Google Play zelf verzamelt (crashgegevens, installaties), valt onder Google. Opnieuw invullen zodra cloud, feedback of updates aangaan |
| Gegevensveiligheid: audio (inspreken) | Voorstel: niet verzameld. De app bewaart geen geluid en verstuurt niets; de herkenning gebeurt op het toestel (`requiresOnDeviceRecognition`). **Laten controleren** en op een echt toestel meten (vliegtuigmodus) voordat je het formulier bijwerkt | Bij de eerste build met inspreken: rechtenoverzicht in Play Console bijwerken (`RECORD_AUDIO`) |
| Gegevensveiligheid: back-up | Niet verzameld en niet gedeeld door SameDay: de gebruiker maakt zelf een versleuteld bestand en kiest zelf waar het heen gaat (deelmenu van het toestel) | Google telt door de gebruiker gestarte overdracht naar een dienst naar keuze niet als "gedeeld" (te controleren in de actuele Play-hulp; die pagina was in deze sessie niet bereikbaar) |
| Abonnementen (later) | Nog niet van toepassing. Zie `docs/ABONNEMENT-EN-WINKELS.md` voor Google Play Billing en de App Store | |
| Gegevensveiligheid: versleuteling onderweg | Niet van toepassing als er geen gegevens worden verzonden | |
| Gegevens verwijderen | Er is geen account. Alle gegevens zijn in de app te wissen (*Instellingen → Jullie gegevens*), gezinsleden ook los | |
| Handelaarsstatus | **Besluit eigenaar** (zie §9) | Niet automatisch "niet-handelaar" omdat er geen KvK-inschrijving is: de status hangt af van de feiten, niet van de inschrijving. Geen privéadres publiceren zonder toestemming van de eigenaar |
| Privacybeleid-URL | De openbare pagina uit `site/privacy/` (GitHub Pages), zodra de eigenaar die online zet | Verplicht voor elke app in Google Play |

## 5. Aanmelden als testgezin

De eigenaar beslist hoe gezinnen zich aanmelden.

- Voor de gesloten test heeft Google per tester een **Google-account (e-mailadres)** nodig.
- Wie dat verzamelt, verwerkt persoonsgegevens. Het eenvoudigst is een Google Groep waar testers zichzelf aanmelden, plus de aanmeldlink van de test.
- Zo hoeft niemand van SameDay een lijst met e-mailadressen bij te houden.
- De Social Media Manager verzamelt zelf geen gegevens (zie het verzoek van 11 december 2026).

### Uitnodiging voor testgezinnen (concept, om te versturen via WhatsApp of mail)

Stuur dit pas als de gesloten test door Google is goedgekeurd en je de aanmeldlink van de test hebt. Stuur de testafspraak (`docs/TESTAFSPRAAK.md` §1) mee en vraag een korte bevestiging terug.

> Hoi! Ik werk aan SameDay, een app voor gezinnen: elke dag één vraag aan tafel, en een jaar later zie je wat iedereen toen antwoordde. Wil je met je gezin 2 weken meetesten op Android? Het is gratis en je hebt alleen je Google-account nodig.
>
> 1. Meld je aan voor de testgroep: https://groups.google.com/g/sameday-testers (tik op "Vragen om lid te worden")
> 2. Open daarna deze link en tik op "Tester worden": [aanmeldlink van de gesloten test]
> 3. Installeer SameDay via de knop naar Google Play op diezelfde pagina.
>
> Belangrijk voor Google: laat de app minstens 14 dagen op je telefoon staan, ook als je hem een dag niet gebruikt. Wat je opvalt, hoor ik graag via sameday.familyapp@gmail.com, liefst zonder namen of antwoorden van kinderen.
>
> In de bijlage staat de testafspraak. Wil je even terugsturen: "Ik doe mee volgens de testafspraak"? Dank je wel!

## 6. Doelgroep en gezinsbeleid (*Families*): uitgangspunt gemengde doelgroep

> Het beleid van Google (support.google.com, play.google/developer-content-policy) was vanuit de ontwikkelomgeving **niet bereikbaar**. Onderstaande eisen zijn de bekende hoofdlijnen; controleer ze in de Play Console en het Policy Center vóór het invullen. Alles hieronder is **Google Play**-beleid, geen wet, tenzij anders vermeld.

**Uitgangspunt:** een **gemengde doelgroep**: volwassenen én kinderen. SameDay wordt beheerd door een volwassene, maar kinderen vanaf 4 jaar beantwoorden vragen aan tafel, en de vormgeving spreekt kinderen aan. Alleen 18+ kiezen zou niet stroken met de feiten.

| Onderdeel | Wat Google vraagt (hoofdlijn) | SameDay | Status |
|---|---|---|---|
| Doelgroep en inhoud | Leeftijdsgroepen kiezen (bijv. 5 en jonger, 6-8, 9-12, 13-15, 16-17, 18+). Bij kinderen in de doelgroep geldt het Families-beleid | Voorstel: alle groepen, de jongste voor kinderen vanaf 4 jaar die samen met een ouder spelen | **[eigenaar]** |
| Families: privacy en gegevens | Geen gegevens van kinderen verzamelen zonder passende grondslag en informatie; voldoen aan de wet (AVG) | De app verzendt geen gezinsgegevens; privacyverklaring met kindersectie | Statisch gecontroleerd, op toestel te meten |
| Families: advertentie-ID, locatie | Geen advertentie-ID (`AD_ID`) of precieze locatie van kinderen | Geen `AD_ID`-recht in de APK, geen locatie | Gecontroleerd in de APK |
| Families: SDK's | Alleen SDK's die geschikt zijn voor gebruik in apps voor kinderen; advertentie-SDK's alleen als zelfgecertificeerd | Geen advertentie- of analyse-SDK. Wel Firebase Messaging, Installations en datatransport (via expo-notifications), zonder configuratie, dus inactief | Bespreken met Google indien gevraagd; overweeg Firebase uit de build te halen |
| Families: rechten | Geen onnodige rechten | Overbodige rechten geblokkeerd (§8) | Opnieuw controleren in de nieuwe build |
| Inhoudsclassificatie (IARC) | Vragenlijst over geweld, seks, taal, gokken, drugs, interactie tussen gebruikers, delen, aankopen | Niets daarvan; delen alleen via het deelmenu, alleen de vraag | Conceptantwoorden in §4 |
| Gegevensveiligheid (Data Safety) | Opgeven welke gegevens de app **van het toestel verzendt** en waarom | "Geen gegevens verzameld of gedeeld", mits de netwerkmeting op een echt toestel dat bevestigt | Te meten (TESTPLAN) |
| Accountverwijdering | Alleen als er accounts zijn | Geen account | Niet van toepassing |
| Contact en privacy-URL | Openbare privacyverklaring, contactadres | Klaar, behalve online zetten | Blokkade tot GitHub Pages aan staat |

**Wettelijk** (los van Google): AVG (art. 8 geldt niet, want er is geen toestemming als grondslag; art. 12 eenvoudige taal voor kinderen) en de Digital Services Act. Die laatste raakt SameDay als app zonder gebruikersinhoud of platformfunctie nauwelijks (Verordening (EU) 2022/2065, art. 28 geldt voor online platforms). **[jurist]**

## 7. Overstap van de bèta-APK naar Google Play

- **Waarom dit belangrijk is:** de APK's via de downloadlink zijn ondertekend met de EAS-sleutel. Een versie uit Google Play wordt ondertekend met de sleutel van Google (*Play App Signing*). Android staat niet toe dat de ene versie de andere bijwerkt: wie overstapt, moet de APK eerst verwijderen. Dan zijn de gegevens weg.
- **Bèta-APK naar een nieuwere bèta-APK:** werkt als een gewone update, met dezelfde sleutel. Herinneringen blijven bewaard.
- **Advies:** testgezinnen met een APK van 12-12-2026 of later maken eerst een back-up (*Instellingen → Back-up en herstel*), verwijderen de APK, installeren via Google Play en zetten de back-up terug op het welkomstscherm. Oudere APK's hebben nog geen back-up: die eerst bijwerken naar een nieuwe bèta-APK. Laat nieuwe testgezinnen meteen via Google Play beginnen.
- **Vooraf melden (verplicht in onze afspraak met testers):** stuur het bericht uit `docs/TESTAFSPRAAK.md` §3 vóór de overstap. Herstel kan alleen met een eigen back-up en de herstelcode; beloof niets daarbuiten. Zie de voorwaarden (versie 1.2, "Back-up en herstel").

## 8. Android-rechten (bèta-build 19d0a212 van 12-12-2026, statisch gecontroleerd)

| Recht | Waarvoor | Besluit |
|---|---|---|
| `INTERNET`, `ACCESS_NETWORK_STATE` | Door React Native en Expo standaard opgenomen. De app maakt in de bèta geen verbindingen (cloud en updates uit) | Laten staan; netwerk op toestel meten |
| `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED`, `VIBRATE`, `WAKE_LOCK` | Herinneringen (lokale meldingen) en herplannen na een herstart | Nodig |
| `RECORD_AUDIO` (nieuw, 17-12-2026, nog niet in een build) | Antwoord inspreken: de spraakherkenning van het toestel zelf zet het om in tekst. Gevraagd bij de eerste tik op de microfoon; er wordt geen geluid bewaard of verstuurd | Nodig. Controleer na de volgende build dat dit het enige nieuwe recht is |
| `USE_BIOMETRIC`, `USE_FINGERPRINT` | Uit expo-secure-store; de app gebruikt geen biometrie | Geblokkeerd |
| `READ_APP_BADGE` en badge-rechten van launchers (Samsung, Huawei, HTC, Sony, Oppo en andere) | Uit expo-notifications; de app zet geen badges (`shouldSetBadge: false`) | Geblokkeerd |
| `com.google.android.c2dm.permission.RECEIVE` | Pushmeldingen via Firebase; de app gebruikt alleen lokale meldingen | Geblokkeerd |
| `BIND_GET_INSTALL_REFERRER_SERVICE` | Install-referrer van Google Play (herkomst van een installatie); niet gebruikt | Geblokkeerd |
| `SYSTEM_ALERT_WINDOW`, `READ/WRITE_EXTERNAL_STORAGE` | Niet nodig | Geblokkeerd |

**Uitkomst build 19d0a212 (met back-up en herstel):** alleen de zes nodige rechten plus het interne `app.sameday.mobile.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION` van Android zelf. Het kiezen van een back-upbestand (expo-document-picker) gebruikt de bestandskiezer van het systeem en voegt **geen** opslagrechten toe. `allowBackup=false`, `expo.modules.updates.ENABLED=false`, alle providers `exported=false`. Controleer dit na elke nieuwe build opnieuw.

## 9. Handelaarsstatus (Digital Services Act en consumentenrecht)

- **Waarom Google ernaar vraagt:** online platforms die consumenten op afstand laten contracteren met handelaren, moeten de gegevens van die handelaren verzamelen en tonen (Verordening (EU) 2022/2065, art. 30 en 31). Google Play vraagt daarom elke ontwikkelaar in de EU of die handelaar is. **Wettelijk** (voor Google) en **Google Play** (voor SameDay).
- **Wat een handelaar is:** iedere natuurlijke persoon of rechtspersoon die handelt voor doeleinden die betrekking hebben op zijn handels-, bedrijfs-, ambachts- of beroepsactiviteit (Richtlijn 2011/83/EU, art. 2 lid 2; DSA art. 3 sub f; art. 6:230g lid 1 sub b BW).
- **Geen inschrijving nodig:** of iemand handelaar is, hangt af van de feiten, niet van een KvK-inschrijving. Het Hof noemt onder meer: of de activiteit georganiseerd en regelmatig is, of er een winstoogmerk is, of de verkoper meer informatie en vaardigheden heeft dan de consument, en of hij een rechtsvorm heeft die commerciële handelingen mogelijk maakt (HvJ 4 oktober 2018, C-105/17, Kamenova, r.o. 37-40). Dat moet per geval worden beoordeeld.
- **Toepassing op SameDay (concept):**
  - Nu: gratis bèta, geen inkomsten, geen onderneming. Dat wijst eerder op **niet-handelaar**.
  - Maar: een uitgewerkt merk, plannen voor een abonnement en een openbare lancering wijzen op een activiteit met een bedrijfsmatig doel. Vanaf het moment dat de app als product met een verdienmodel wordt aangeboden, is **handelaar** waarschijnlijk.
  - **[jurist]** beoordeelt wanneer de grens wordt overschreden; **[eigenaar]** beslist wat in de Play Console wordt ingevuld.
- **Besluit eigenaar (12-12-2026):** tijdens de gratis bèta **niet-handelaar**; vóór er betaald kan worden, regelt de eigenaar een zakelijk adres en wordt de status herzien. Geen privéadres publiceren.
- **Gevolg van "handelaar":** Google toont naam, adres, telefoon en e-mail in de winkel. **Geen privéadres publiceren zonder toestemming van de eigenaar.** Opties: een zakelijk adres, bijvoorbeeld een correspondentieadres bij inschrijving in het Handelsregister, of de status pas wijzigen zodra er een zakelijk adres is. Dat kan kosten met zich meebrengen: alleen met toestemming van de eigenaar.
- **Gevolg van "niet-handelaar":** Google meldt aan gebruikers in de EU dat consumentenrecht niet van toepassing is op de overeenkomst met de ontwikkelaar. De voorwaarden van SameDay beloven wel dat dwingende consumentenbescherming blijft gelden; dat is ruimer en niet in strijd.

## 10. Abonnement op Android (besluit 24-12-2026)

1. **Betaalprofiel** in Play Console: naam, adres, bankrekening, belastinggegevens. Google controleert dit.
2. **Build uploaden** met de betaalbibliotheek (`playtest` volstaat). Zonder die build laat Play Console geen abonnement aanmaken.
3. **Abonnement aanmaken** (*Geld verdienen → Abonnementen*):
   - product-ID `sameday_monthly`, naam `SameDay`;
   - basisabonnement-ID `monthly`, automatisch verlengend, 1 maand, € 3,99 in Nederland;
   - aanbieding `trial-14`: nieuwe klanten, één fase: gratis, 14 dagen;
   - basisabonnement én aanbieding activeren.
4. **Licentietester** toevoegen (*Instellingen → Licentietests*) en een `production`-build in de interne test zetten.
5. **Testen op een telefoon:** prijs en proef zichtbaar, kopen, annuleren, herstellen na herinstallatie, verlopen, vliegtuigmodus.
6. **Vóór de aanvraag voor productie:** in-app aankopen melden bij de inhoudsclassificatie, de storetekst aanvullen met prijs en proef (en "Dit is een testversie" en "101 vragen" weghalen), en de juridische teksten 1.6 publiceren.
