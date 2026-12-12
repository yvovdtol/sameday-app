# Google Play: gesloten test

> Stand: 11 december 2026. Dit draaiboek hoort bij de bèta met testgezinnen (`docs/TESTPLAN.md` → "Bèta").
> Teksten over privacy en de antwoorden op de vragenlijsten zijn **concepten**. Laat ze nakijken voordat je ze invult (zie `docs/PRIVACY-EN-JURIDISCH.md`).

## 1. Wat in de app al klaar is

| Onderdeel | Stand |
|-----------|-------|
| Pakketnaam | `app.sameday.mobile`. Kan na de eerste upload nooit meer veranderen |
| Build voor Google Play | `eas build --profile production --platform android` maakt een app-bundel (AAB) |
| Inhoud van die build | EAS-omgeving `production` (geen variabelen), `EXPO_PUBLIC_CLOUD_OFF=1` en `SAMEDAY_UPDATES=off`: geen testprofiel, geen account, geen cloud en geen update-controle bij Expo. Gezinsgegevens blijven op de telefoon. Nieuwe versies gaan alleen via Google Play |
| Versienummers | Het versienummer voor Google (`versionCode`) beheert EAS en verhoogt het bij elke build (`autoIncrement`). De getoonde versie staat in `app.json` (`1.0.0`) |
| Ondertekening | De uploadsleutel staat bij Expo (EAS-credentials). Google Play beheert de definitieve sleutel (*Play App Signing*) |
| Android-rechten | Internet, trillen, meldingen (`POST_NOTIFICATIONS`) en meldingen na herstart (`RECEIVE_BOOT_COMPLETED`). Niet nodig en daarom geblokkeerd in `app.json`: over andere apps tekenen (`SYSTEM_ALERT_WINDOW`) en de oude opslagrechten |
| Back-up van Android | Uit (`allowBackup: false`) |
| Uploaden | `eas.json` → `submit.production.android`: spoor `alpha` (= gesloten test), status `draft` |
| Afbeeldingen | `store/google-play/`: pictogram 512×512, banner 1024×500 (nl, en), 5 telefoonschermen 1080×1920 (nl, en), allemaal met het fictieve voorbeeldgezin. Opnieuw maken: `node scripts/store/google-play.cjs` (met de webpreview aan) |

**De link van de gesloten test komt nooit in `src/config/links.ts`.** Die link is alleen voor testers. De Social Media Manager plaatst wat daar staat publiekelijk.

## 2. Stappen voor de eigenaar in de Play Console

We doen dit samen, één handeling per keer.

1. **Ontwikkelaarsaccount.**
   - Een persoonlijk account op play.google.com/console, eenmalig ongeveer $25 (alleen met akkoord van de eigenaar).
   - Daarna volgt de identiteitscontrole.
2. **App aanmaken.**
   - Naam *SameDay*.
   - Standaardtaal Nederlands, of Engels als je internationaal begint.
   - Soort: app. Gratis.
3. **Privacyverklaring online.** ⛔ Dit blokkeert nog.
   - Google vraagt een openbare URL.
   - De pagina staat klaar in `site/privacy/` en wordt gemaakt uit de teksten in de app (`npm run site:build`).
   - **Online zetten:** de workflow `.github/workflows/pages.yml` publiceert `site/` via GitHub Pages vanaf `main`.
     - Eenmalig instellen: *Settings → Pages → Source: GitHub Actions*.
     - De adressen worden dan `https://yvovdtol.github.io/sameday-app/privacy/` en `https://yvovdtol.github.io/sameday-app/terms/`. Een eigen domein kan later.
     - Alle links op de pagina's (taalkeuze, naar de voorwaarden, het lettertype) worden lokaal gecontroleerd. Na publicatie controleer je ze één keer online.
   - **Stand:** versie 1.0 ter eindcontrole. Het label "concept" blijft staan tot de open punten in `docs/PRIVACY-VERWERKINGEN.md` en het opleverdocument zijn opgelost. Presenteer de tekst niet als juridisch goedgekeurd.
4. **App-inhoud** (menu *Beleid → App-inhoud*). Conceptantwoorden staan in §4:
   - privacyverklaring;
   - advertenties;
   - toegang tot de app;
   - inhoudsclassificatie;
   - doelgroep;
   - gegevensveiligheid;
   - overheids-, financiële en gezondheidsapp: nee.
5. **Store-vermelding.**
   - De teksten staan in §3.
   - De afbeeldingen staan in `store/google-play/`.
   - Contactadres: sameday.familyapp@gmail.com.
6. **Landen.** Beperk de gesloten test en de eerste release tot Nederland, of hooguit de EU-landen (*Testen → Gesloten testen → Landen/regio's*, later *Productie → Landen/regio's*). Andere rechtsgebieden (Turkije, Brazilië, VS) zijn juridisch nog niet beoordeeld. De app blijft wel 8 talen hebben.
7. **Testers.**
   - Maak een Google Groep (bijvoorbeeld *SameDay-testers*) of een e-maillijst in de Play Console.
   - Testers hebben een Google-account nodig.
8. **Eerste build uploaden** (eenmalig met de hand; Google eist dat).
   - Ik maak de AAB via EAS.
   - Jij downloadt hem op expo.dev en uploadt hem bij *Testen → Gesloten testen → Release maken*.
9. **Ter beoordeling indienen.**
   - Na goedkeuring (meestal enkele dagen) krijg je een aanmeldlink voor testers.
10. **Daarna automatisch.**
   - Voor `eas submit` is een sleutel van een Google-serviceaccount nodig.
   - Die upload je zelf op expo.dev (*Credentials*). Nooit in de repository en nooit in de chat.

### Regels van Google voor nieuwe persoonlijke accounts

- Je mag pas officieel publiceren als een gesloten test **minstens 12 testers** heeft die **14 dagen achter elkaar** zijn aangemeld.
- Daarna vraagt Google naar de test, bijvoorbeeld wat je met de feedback hebt gedaan. Houd dus bij wat testers melden en wat er veranderde.

## 3. Store-teksten (concept)

Beschrijf alleen functies die in `docs/APP-FUNCTIONALITEITEN.md` als ✅ staan. Noem geen versleuteling, cloud of accounts.

### Nederlands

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

### English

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
| Doelgroep | **Besluit eigenaar, niet automatisch 18+.** Advies: kies de leeftijdsgroepen waarvoor de app echt bedoeld is. Kinderen doen mee aan tafel (vragen vanaf 4 jaar), dus de eerlijkste keuze is een gemengde doelgroep: volwassenen plus de kinderleeftijden. Dan geldt het gezinsbeleid (*Families*). Zie §6 | Kies je alleen 18+, dan moet de app en de winkeltekst duidelijk niet op kinderen gericht zijn. Door de vormgeving en de kindervragen is de kans groot dat Google dat anders ziet |
| Inhoudsclassificatie (IARC) | Geen geweld, seks, grof taalgebruik, gokken of drugs. Gebruikers kunnen binnen de app geen contact met elkaar hebben. Delen gaat alleen via het deelmenu van de telefoon, en alleen de vraag | |
| Gegevensveiligheid: gegevens van het gezin | Niet verzameld: ze verlaten de telefoon niet | Geldt voor de build zonder cloud. Zodra de cloud aangaat, moet dit formulier opnieuw |
| Gegevensveiligheid: app-updates | Niet van toepassing: de build voor Google Play vraagt niet bij Expo naar updates (`SAMEDAY_UPDATES=off`, gecontroleerd in het Android-manifest na `expo prebuild`) | Nog niet gemeten met netwerkverkeer op een echt toestel. Doe dat vóór je het formulier indient |
| Gegevensveiligheid: samenvatting | Voorstel: *Er worden geen gebruikersgegevens verzameld of gedeeld*. **Laten controleren** | Google telt gegevens die alleen op het toestel blijven niet als verzameld. Wat Google Play zelf verzamelt (crashgegevens, installaties), valt onder Google. Opnieuw invullen zodra cloud, feedback of updates aangaan |
| Gegevensveiligheid: versleuteling onderweg | Niet van toepassing als er geen gegevens worden verzonden | |
| Gegevens verwijderen | Er is geen account. Alle gegevens zijn in de app te wissen (*Instellingen → Jullie gegevens*), gezinsleden ook los | |
| Handelaarsstatus | Niet-handelaar (zo ingevuld) | Klopt zolang SameDay gratis is en geen onderneming is. Met het abonnement of een KvK-inschrijving wordt het *handelaar*; dan toont Google adres, telefoon en e-mail openbaar. Gebruik dan een zakelijk adres (bijvoorbeeld via de KvK-inschrijving), geen privéadres zonder overleg. Controleer in de Play Console welke gegevens nu openbaar zijn |
| Privacybeleid-URL | De openbare pagina uit `site/privacy/` (GitHub Pages), zodra de eigenaar die online zet | Verplicht voor elke app in Google Play |

## 5. Aanmelden als testgezin

De eigenaar beslist hoe gezinnen zich aanmelden.

- Voor de gesloten test heeft Google per tester een **Google-account (e-mailadres)** nodig.
- Wie dat verzamelt, verwerkt persoonsgegevens. Het eenvoudigst is een Google Groep waar testers zichzelf aanmelden, plus de aanmeldlink van de test.
- Zo hoeft niemand van SameDay een lijst met e-mailadressen bij te houden.
- De Social Media Manager verzamelt zelf geen gegevens (zie het verzoek van 11 december 2026).

## 6. Doelgroep en gezinsbeleid (*Families*)

**Feiten:**

- SameDay wordt geïnstalleerd en beheerd door een volwassene en samen met het gezin gebruikt.
- Kinderen beantwoorden vragen. Er zijn aparte varianten voor jonge kinderen, vanaf 4 jaar.
- De app verzamelt en deelt geen gegevens. Er zijn geen advertenties, geen analyse-SDK's, geen account en geen locatie.

**Wat het gezinsbeleid vraagt** (alleen gelden als kinderen tot de doelgroep horen):

- **Een privacybeleid.** Klaar.
- **Geen advertenties, of alleen via gecertificeerde advertentie-SDK's.** Niet van toepassing: er zijn geen advertenties.
- **Geen gegevens van kinderen verzamelen zonder de juiste grondslag, geen advertentie-ID en geen precieze locatie.** Klopt voor de build zonder cloud. Nog te meten op een echt toestel, zie `docs/TESTPLAN.md`.
- **Inhoud geschikt voor kinderen.** De vragen zijn daarvoor gemaakt.
- **Gegevensveiligheid en doelgroep naar waarheid invullen.**

**Advies:** een gemengde doelgroep (volwassenen plus de kinderleeftijden).

- Met de huidige privacyarchitectuur is aan het gezinsbeleid te voldoen, en de app vraagt geen gegevens van kinderen.
- Alleen 18+ is alleen verdedigbaar als kinderen de app nooit zelf bedienen en de winkeltekst en vormgeving duidelijk op ouders zijn gericht.
- De eigenaar beslist.
- Laat de keuze meenemen in de juridische toets, omdat ze ook bepaalt wat later met cloud en abonnement mag.

## 7. Overstap van de bèta-APK naar Google Play

- **Waarom dit belangrijk is:** de APK's via de downloadlink zijn ondertekend met de EAS-sleutel. Een versie uit Google Play wordt ondertekend met de sleutel van Google (*Play App Signing*). Android staat niet toe dat de ene versie de andere bijwerkt: wie overstapt, moet de APK eerst verwijderen. Dan zijn de gegevens weg.
- **Bèta-APK naar een nieuwere bèta-APK:** werkt als een gewone update, met dezelfde sleutel. Herinneringen blijven bewaard.
- **Advies:** laat testgezinnen die met de APK zijn begonnen, pas overstappen nadat er een importfunctie is (een export terugzetten, zie `docs/ROADMAP.md`). Laat nieuwe testgezinnen meteen via Google Play beginnen.
