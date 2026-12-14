# Licenties: software, lettertypen, illustraties en vragen (intern)

> Stand: 12 december 2026. **Concept**, niet juridisch getoetst.

## 1. Software in de app

- **Bron:** `scripts/licenses/packages.json` bevat de pakketten die werkelijk in de Android-app zitten: de JS-bundel volgens de bronkaart van `expo export`, plus de automatisch gekoppelde native modules. Dat zijn 78 pakketten. Het overzicht telt 81 regels, omdat de twee lettertypepakketten ook een aparte lettertypelicentie hebben.
- **In de app:** Instellingen → Licenties toont per onderdeel de naam, versie, licentie, copyrightregel(s) en de volledige licentietekst (`src/content/licenses.json`, gemaakt met `npm run licenses:build`).
- **Bewaakt:** `npm test` faalt als een afhankelijkheid ontbreekt in het overzicht of als het overzicht niet meer klopt met `node_modules`.

| Licentie | Aantal onderdelen | Plichten | Status |
|---|---|---|---|
| MIT | 74 | Copyrightregel en licentietekst meeleveren | Voldaan via het licentiescherm |
| ISC | 2 | Idem | Voldaan |
| 0BSD | 1 | Geen | – |
| MIT AND OFL-1.1 (lettertypepakketten) | 2 | Zie §2 | Voldaan |

- **Geen copyleft in de app:** in de volledige productieboom komen MPL-2.0 (lightningcss), CC-BY-4.0 (caniuse-lite), Python-2.0 (argparse) en "BSD-3-Clause OR GPL-2.0" (node-forge) voor. Dat zijn **bouwgereedschappen**; ze zitten niet in de app. Bij node-forge geldt bovendien een keuze voor de BSD-licentie.
- **Supabase-code:** de Supabase-bibliotheken (MIT) zitten in de bundel, maar de cloud staat uit in bèta- en productiebuilds (`EXPO_PUBLIC_CLOUD_OFF=1`). Ze staan in het overzicht.
- **Open (vóór de openbare lancering, licentieplicht):** de **native Android-bibliotheken** (AndroidX, Firebase via expo-notifications, Hermes, Fresco, OkHttp, Yoga, Kotlin-bibliotheken en andere) staan nog niet afzonderlijk in het overzicht. Het scherm noemt ze alleen in het algemeen, met "nog te bevestigen". De meeste vallen onder Apache-2.0, dat een kopie van de licentie en eventuele NOTICE-teksten vraagt (Apache-2.0, §4). **Oplossing:** de lijst uit de Gradle-afhankelijkheden van de releasebuild halen, bijvoorbeeld met een config-plugin of een EAS-buildstap, en toevoegen aan `licenses.json`. Dat is een eigen klus.

## 2. Lettertypen

| Lettertype | Licentie | Copyright | Waar | Plichten |
|---|---|---|---|---|
| Lora | SIL Open Font License 1.1 | 2011 The Lora Project Authors | App (titels, vragen en citaten, via `@expo-google-fonts/lora`), site (`site/fonts/lora-600.ttf`) | Copyrightregel en licentie meeleveren; lettertype niet los verkopen; gereserveerde namen niet gebruiken voor gewijzigde versies |
| Fraunces | SIL Open Font License 1.1 | 2018 The Fraunces Project Authors | Alleen het logo (woordmerk, omgezet naar paden) | Copyrightregel en licentie meeleveren; lettertype niet los verkopen; gereserveerde namen niet gebruiken voor gewijzigde versies |
| Inter | SIL Open Font License 1.1 | 2020 The Inter Project Authors | App, site | Idem |

- **App:** de OFL-tekst en copyrightregel staan in het licentiescherm.
- **Site:** `site/fonts/OFL-lora.txt` en `OFL-inter.txt`, met een link onderaan elke pagina.
- **Huisstijl:** de Brand Kit (`brand/`) bevat het logo met de woordmerk-letters als omtrekken (`scripts/brand/outline-logo-text.py`). Een afbeelding gemaakt met een OFL-lettertype valt niet onder de OFL ("documents created using the Font Software" zijn vrij). Geen plicht.

## 3. Illustraties, pictogrammen, doodles en logo

- **Herkomst:** zelf gemaakt in deze repository als code (`src/components/icons/glyphs/*.ts`, `src/components/icons/Doodles.tsx`, `src/components/Logo.tsx`). De app-iconen in `assets/` zijn daaruit gemaakt. Er zijn geen iconenbibliotheken, stockillustraties of afbeeldingen van derden.
- **Fictieve voorbeeldgegevens:** `src/data/demoFamily.ts`, zelf geschreven.
- **Auteursrecht:** in de EU is een werk beschermd als het een eigen intellectuele schepping van de maker is (HvJ 16 juli 2009, C-5/08, Infopaq, r.o. 37). Een deel van het ontwerp is met hulp van een AI-assistent gemaakt. Of en in welke mate daar auteursrecht op rust, hangt af van de creatieve keuzes van de eigenaar. De voorwaarden zeggen daarom "voor zover ze wettelijk beschermd zijn". **[jurist]** bij een merkregistratie of geschil.
- **Merk:** de naam "SameDay" is niet als merk geregistreerd en niet op beschikbaarheid onderzocht. **Aanbevolen** vóór de openbare lancering: een merkenonderzoek (Benelux/EU). Dat kost geld: alleen met toestemming van de eigenaar.

## 4. Vragen

- **Herkomst:** de 101 vragen, vervolgvragen en varianten zijn voor SameDay geschreven, in 8 talen, met hulp van een AI-assistent. Ze zijn niet overgenomen uit boeken, kaartspellen of andere apps. Een systematische vergelijking met bestaande gespreksspellen is **niet** gedaan.
- **Risico:** korte, algemene vragen ("Wat was het leukste van je dag?") zijn meestal niet beschermd. Een letterlijk overgenomen, oorspronkelijke formulering kan dat wel zijn. **Aanbevolen:** vóór de openbare lancering steekproefsgewijs zoeken op letterlijke overeenkomsten.
- **Feestdagen en landen:** feitelijke gegevens (`src/content/holidays.ts`, `countries.ts`), zelf samengesteld.

## 5. Diensten

Expo (EAS Build), Google Play en GitHub hebben eigen gebruiksvoorwaarden voor het account van de eigenaar. Die gaan over het gebruik van de dienst, niet over licenties in de app. Er zijn geen betaalde abonnementen afgesloten.
