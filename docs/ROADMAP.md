# Toekomstige ontwikkelingen

> Gedeeld document. Alles hieronder is **nog niet beschikbaar**: presenteer het nergens als bestaande functie. De app-sessie werkt dit bij.

## Fase 3: Techniek (nog open)
- **Account en cloud: bevroren (besluit A3, 12-12-2026).** Er komt geen centrale database met gezinsgegevens en geen verplicht account. De bestaande cloudcode blijft alleen voor het testprofiel met fictieve gegevens en wordt niet verder ontwikkeld. Herstel op een nieuwe telefoon gaat via de versleutelde back-up.
- **Automatische back-ups naar de eigen opslag van het gezin** (iCloud Drive, Google Drive): onderzoeken na de lancering. Vraagt per platform een eigen koppeling, extra toestemmingen en een juridische toets (`docs/ARCHITECTURE.md` → "Back-up en herstel").
- **Juridisch (besluit eigenaar, 12 december 2026):**
  - **Bèta zonder cloud:** geen betaalde juridische controle. De eigenaar maakt de teksten definitief, met zijn naam en een contactadres, nadat hij ze heeft goedgekeurd. Daarna mag "concept" eraf, maar "juridisch gecontroleerd" niet.
  - **Vóór cloud voor echte gezinnen en vóór het abonnement:** één gerichte toets door een privacyjurist op kinderen, cloud (verwerkers) en abonnement (proefperiode, verlengen, opzeggen). Pas als het abonnement wat oplevert of vlak voor die stap.

## Fase 4: Bèta en publicatie
- **Bèta met echte testgezinnen** via TestFlight (iOS) en een gesloten test in Google Play, zie `docs/TESTPLAN.md` → "Bèta".
  - Android: de build, de store-teksten en het draaiboek zijn klaar (`docs/GOOGLE-PLAY.md`).
  - Wacht op het ontwikkelaarsaccount van de eigenaar en een online privacyverklaring.
  - Google eist voor nieuwe persoonlijke accounts 12 testers gedurende 14 dagen, voordat de app gepubliceerd mag worden.
  - iOS: iOS-configuratie, winkelteksten in 8 talen, schermafbeeldingen, privacylabel en draaiboek klaar (`docs/APP-STORE.md`, 19-12-2026). Wacht op het Apple Developer-account en de eerste build.
- Testen op verschillende toestellen, schermformaten en talen.
- **iOS-back-ups (vóór de iOS-bèta in TestFlight):** de sleutel staat al op "alleen dit toestel" (`AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`), dus een iCloud- of computerback-up bevat de gegevens alleen versleuteld en zonder sleutel. Nog te doen: beslissen of de opslag ook buiten de iOS-back-up moet blijven (uitsluiten van back-up), en dat op een iPhone testen. De privacyverklaring 1.4 beschrijft de huidige werking (inhoud kan versleuteld in de back-up, de sleutel niet; nog te bevestigen).
- **Juridisch vóór de openbare lancering** (overzicht in het opleverdocument van versie 1.1):
  - rol van SameDay bij de gegevens op het toestel en artikel 9 AVG laten beoordelen (`docs/PRIVACY-VERWERKINGEN.md` §3); zo nodig een DPIA. Of dat een betaalde jurist wordt, beslist de eigenaar (zie het besluit hierboven);
  - DPF-certificeringen van Google, Expo en GitHub controleren;
  - handelaarsstatus en een adres dat openbaar mag (`docs/GOOGLE-PLAY.md` §9);
  - licenties van de native Android-bibliotheken in het licentieoverzicht (`docs/LICENTIES.md`);
  - vertalingen van de juridische teksten laten nakijken.
- **Back-up op echte toestellen testen** (gebouwd, zie `docs/APP-FUNCTIONALITEITEN.md`): back-up maken op Android en terugzetten op een iPhone en andersom, opslaan in Google Drive, iCloud Drive en OneDrive, de snelheid van de sleutelafleiding op een oudere telefoon, en de maandelijkse melding. Let op: de bèta-APK's van vóór 12 december 2026 hebben nog geen back-up, dus wie daarvan overstapt naar Google Play verliest zijn gegevens nog steeds (`docs/GOOGLE-PLAY.md` §7).
- **Proefperiode en abonnement (voor de officiële lancering, besluiten V1–V7 en P1–P6 in `docs/PROJECTBESLUITEN.md`):**
  - 14 dagen gratis met de volledige app vanaf het eerste gebruik, daarna één abonnement voor de hele app. Geen freemium, bundels, niveaus, advertenties of account. Prijs en periodes bepaalt de eigenaar later.
  - Betalen en beheren alleen via Apple en Google. Herinneringen blijven na afloop altijd te bekijken, exporteren, back-uppen en verwijderen; voor nieuwe momenten is een abonnement nodig. Back-up en herstel blijven gratis.
  - **Voorbereid, uitgeschakeld:** `src/config/commerce.ts`, `src/domain/access.ts` (zie `docs/ARCHITECTURE.md`). Nog te bouwen: een betaalbibliotheek (StoreKit / Play Billing, eventueel RevenueCat alleen met akkoord), de abonnementsschermen, "Aankopen herstellen", de commerciële voorwaarden (concept: `docs/VOORWAARDEN-COMMERCIEEL-CONCEPT.md`) en een nieuwe privacyverklaring.
  - **Open vragen en beperkingen:** zie `docs/ABONNEMENT-EN-WINKELS.md` (o.a. of Apple een proefperiode buiten StoreKit toestaat, geen abonnement over iOS en Android heen zonder account).
  - **iPhone (19-12-2026):** abonnement gebouwd voor de eerste App Store-versie, met de proef van Apple; zie `docs/APP-STORE.md`. Android volgt later.
  - **Eerst nodig (eigenaar):** waarschijnlijk een KvK-inschrijving; handelaarsstatus in Google Play; betaalprofielen en de overeenkomst voor betaalde apps bij Google en Apple; prijs en periodes; juridische toets van de commerciële voorwaarden.
- Publicatie in de App Store en Google Play, alleen met toestemming van de eigenaar. Pas daarna komt er een echte downloadlink.

## Versie 1.1 / 1.2: Bijzondere momenten
Pas bouwen als de kern stabiel is en de bèta loopt. Voor alles geldt:
- alles is optioneel;
- een animatie hoogstens één keer per bijzondere dag, kort en rustig;
- "Beweging verminderen" wordt gerespecteerd;
- er worden geen extra persoonsgegevens verzameld;
- de app blijft eenvoudig.

Gepland:
- **Feestdagthema's:**
  - optionele, tijdelijke accenten in de huisstijl, zoals kerstkleuren en een kleine illustratie, rond feestdagen die het gezin zelf heeft gekozen (land en tradities);
  - uit te zetten in Instellingen.
- **Verjaardagen:**
  - naast de leeftijd optioneel dag en maand per gezinslid (de basis bestaat al via Bijzondere dagen, zonder geboortejaar);
  - op de dag zelf een persoonlijke felicitatie, een korte confetti-animatie en een verjaardagsvraag die elk jaar terugkomt, zodat de antwoorden te vergelijken zijn.
- **Nieuwjaar (1 januari):**
  - een korte, optionele vuurwerk-animatie bij de eerste keer openen;
  - goede voornemens per gezinslid, en eventueel gezamenlijke gezinsdoelen.
- **Spraak naar tekst (tik om in te spreken):** gebouwd op 17-12-2026; wacht op een nieuwe build en tests op echte Android- en iOS-toestellen (microfoontoestemming, talen die niet op het toestel staan, offline). Zie `docs/SPRAAK-NAAR-TEKST.md`.
- **Onboarding vernieuwen:** gebouwd op 17-12-2026 volgens `docs/mockups/onboarding-v2.png`; in de webversie getest. Nog te doen: testen op echte Android- en iOS-toestellen (overslaan, opnieuw bekijken, meldings- en microfoontoestemming), daarna pas een nieuwe build na akkoord van de eigenaar.
- **Kwartaalterugblik:** elk kwartaal een optionele terugblik op de voornemens, met hoe het gaat en de voortgang. Bewaard als herinnering.
- **Jaarafsluiting (31 december):** een optionele terugblik op bijzondere antwoorden, hoogtepunten en voornemens, voortbouwend op "Jullie jaar in woorden".

## Later
- **Twee telefoons per gezin:** beide ouders gebruiken SameDay op hun eigen telefoon en zien elkaars wijzigingen. Pas na de bèta, als testgezinnen dit missen. Vraagt wijzigingen ontvangen en een regel voor gelijktijdige wijzigingen.
- **Social Media Manager:** een aparte contentgenerator in `social-media/`, gebouwd door een tweede Claude-sessie (zie `CLAUDE.md`).
- **Fotoalbum:** een digitaal of gedrukt album van het jaar om te bestellen. De gegevensstructuur staat klaar (`src/domain/yearReview.ts`, versie 1); de verkoop is niet gebouwd.
