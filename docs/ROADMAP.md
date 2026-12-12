# Toekomstige ontwikkelingen

> Gedeeld document. Alles hieronder is **nog niet beschikbaar**: presenteer het nergens als bestaande functie. De app-sessie werkt dit bij.

## Fase 3: Techniek (nog open)
- **Account en cloud:** gebouwd en op de testdatabase getest (inloggen met e-mailcode, cloudkopie, offline wachten, herstel op een nieuwe telefoon, account verwijderen), maar alleen in testbuilds met fictieve gegevens. Nog nodig vóór echte gezinnen:
  - een apart Supabase-project voor echte gegevens (EU) en een eigen domein voor de afzender van de e-mails;
  - de koppeling in de gewone app (nu alleen in het testprofiel).
- **Bèta-afspraak:** één account en één telefoon per gezin. De cloud dient als back-up en voor herstel op een nieuwe telefoon.
- **Verwijderen in de cloud (vóór cloud voor echte gezinnen):** "Alle gegevens verwijderen" en "Account verwijderen" moeten ook de cloudkopie wissen, met een vaste termijn voor back-ups bij Supabase. Verwerkersovereenkomst met Supabase, DPIA en een nieuwe privacyverklaring vooraf (`docs/DPIA-TOETS.md`).
- **Juridisch (besluit eigenaar, 12 december 2026):**
  - **Bèta zonder cloud:** geen betaalde juridische controle. De eigenaar maakt de teksten definitief, met zijn naam en een contactadres, nadat hij ze heeft goedgekeurd. Daarna mag "concept" eraf, maar "juridisch gecontroleerd" niet.
  - **Vóór cloud voor echte gezinnen en vóór het abonnement:** één gerichte toets door een privacyjurist op kinderen, cloud (verwerkers) en abonnement (proefperiode, verlengen, opzeggen). Pas als het abonnement wat oplevert of vlak voor die stap.

## Fase 4: Bèta en publicatie
- **Bèta met echte testgezinnen** via TestFlight (iOS) en een gesloten test in Google Play, zie `docs/TESTPLAN.md` → "Bèta".
  - Android: de build, de store-teksten en het draaiboek zijn klaar (`docs/GOOGLE-PLAY.md`).
  - Wacht op het ontwikkelaarsaccount van de eigenaar en een online privacyverklaring.
  - Google eist voor nieuwe persoonlijke accounts 12 testers gedurende 14 dagen, voordat de app gepubliceerd mag worden.
  - iOS wacht op het Apple Developer-account.
- Testen op verschillende toestellen, schermformaten en talen.
- **iOS-back-ups (vóór de iOS-bèta in TestFlight):** de sleutel staat al op "alleen dit toestel" (`AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`), dus een iCloud- of computerback-up bevat de gegevens alleen versleuteld en zonder sleutel. Nog te doen: beslissen of de opslag ook buiten de iOS-back-up moet blijven (uitsluiten van back-up), en dat op een iPhone testen. De privacyverklaring noemt nu alleen Android.
- **Juridisch vóór de openbare lancering** (overzicht in het opleverdocument van versie 1.1):
  - rol van SameDay bij de gegevens op het toestel en artikel 9 AVG laten beoordelen (`docs/PRIVACY-VERWERKINGEN.md` §3); zo nodig een DPIA. Of dat een betaalde jurist wordt, beslist de eigenaar (zie het besluit hierboven);
  - DPF-certificeringen van Google, Expo en GitHub controleren;
  - handelaarsstatus en een adres dat openbaar mag (`docs/GOOGLE-PLAY.md` §9);
  - licenties van de native Android-bibliotheken in het licentieoverzicht (`docs/LICENTIES.md`);
  - vertalingen van de juridische teksten laten nakijken.
- **Export terugzetten (import).** Nodig vóór de openbare lancering, en voordat testgezinnen overstappen van de bèta-APK naar Google Play: die versies hebben een andere ondertekening, dus Android kan de ene niet over de andere installeren (zie `docs/GOOGLE-PLAY.md` §7). Ook nuttig bij een nieuwe telefoon.
- **Abonnement (voor de officiële lancering):** twee weken gratis proberen, daarna een maandabonnement.
  - **Betalen:** via Google Play Billing en Apple (StoreKit), eventueel met een koppeldienst zoals RevenueCat. Die maken we alleen aan met akkoord van de eigenaar.
  - **Herinneringen blijven van het gezin:** wat een gezin heeft opgeschreven, blijft na het stoppen altijd leesbaar en exporteerbaar. Het abonnement geeft toegang tot nieuwe vragen en de bijbehorende functies. De precieze verdeling bepaalt de eigenaar.
  - **Testgezinnen:** de bèta is gratis. Het abonnement wordt tijdens de bèta gebouwd en getest met testbetalingen, waarbij niemand echt betaalt.
  - **Eerst nodig (eigenaar):**
    - waarschijnlijk een KvK-inschrijving (bijvoorbeeld via Wanderpret);
    - de handelaarsstatus in Google Play omzetten naar handelaar;
    - betaalprofielen bij Google en Apple, met de overeenkomst voor betaalde apps;
    - prijs, en de voorwaarden voor proefperiode en opzeggen, juridisch gecontroleerd.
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
- **Kwartaalterugblik:** elk kwartaal een optionele terugblik op de voornemens, met hoe het gaat en de voortgang. Bewaard als herinnering.
- **Jaarafsluiting (31 december):** een optionele terugblik op bijzondere antwoorden, hoogtepunten en voornemens, voortbouwend op "Jullie jaar in woorden".

## Later
- **Twee telefoons per gezin:** beide ouders gebruiken SameDay op hun eigen telefoon en zien elkaars wijzigingen. Pas na de bèta, als testgezinnen dit missen. Vraagt wijzigingen ontvangen en een regel voor gelijktijdige wijzigingen.
- **Social Media Manager:** een aparte contentgenerator in `social-media/`, gebouwd door een tweede Claude-sessie (zie `CLAUDE.md`).
- **Fotoalbum:** een digitaal of gedrukt album van het jaar om te bestellen. De gegevensstructuur staat klaar (`src/domain/yearReview.ts`, versie 1); de verkoop is niet gebouwd.
