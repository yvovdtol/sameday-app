# Privacy, beveiliging en juridische eisen

> **Concept, geen juridisch advies.** Dit document brengt in kaart wat er nodig is voor een internationale lancering. Een jurist met kennis van privacyrecht en kinderen moet het controleren voordat iets hiervan als definitief wordt gepresenteerd. Stand: 9 december 2026.

## 1. Welke gegevens SameDay verwerkt

| Gegeven | Van wie | Waarom nodig | Waar nu |
|---------|---------|--------------|---------|
| Gezinsnaam | gezin | herkenning in de app | toestel |
| Voornaam | volwassenen en kinderen | beurten en herinneringen | toestel |
| Geschatte leeftijd (referentiedatum, geen geboortedatum) | volwassenen en kinderen | vragen passend bij leeftijd | toestel |
| Pictogram en kleur | volwassenen en kinderen | herkenning | toestel |
| Antwoorden en hoogtepunten (vrije tekst) | volwassenen en kinderen | de kern van de app | toestel |
| Verjaardag (alleen dag en maand) | optioneel | verjaardagsvraag | toestel |
| Instellingen (taal, land, tradities, vraagdagen, herinneringstijd) | gezin | werking | toestel |
| Duimpjes per vraag | gezin | vraagkeuze; anonieme totalen alleen met toestemming | toestel; totalen nog nooit verstuurd |

**Niet verwerkt:**
- e-mail (pas bij een account), achternaam, foto's, locatie;
- advertentie-ID's, tracking of analytics.

**Gevoelig:**
- Vrije tekst kan gevoelige informatie bevatten (gezondheid, geloof, gevoelens).
- Feestdagtradities kunnen een religieuze overtuiging verraden. Dat is een bijzonder persoonsgegeven onder de AVG, art. 9.
- Dit telt mee bij de risicoanalyse (DPIA).

## 2. Stand van de beveiliging (gecontroleerd in de code)

| Onderwerp | Stand | Toelichting |
|-----------|-------|-------------|
| Authenticatie | 🟡 gebouwd, alleen in testbuilds | Voorstel: Supabase Auth met e-mail (magic link) en Sign in with Apple/Google, alleen voor ouders. Sessietokens in de Keychain/Keystore (`expo-secure-store`, al voorbereid) |
| Scheiding tussen gezinnen | 🟡 getest op staging, app nog niet gekoppeld | Row Level Security op alle tabellen (`0001`–`0005`). `0006` voegt samengestelde sleutels toe, zodat een rij nooit naar een avond of gezinslid van een ander gezin kan wijzen. Op 2026-12-10 op het echte Supabase-project "SameDay staging" getest met fictieve accounts: alle 32 controles geslaagd (`supabase/tests/isolation.test.sql`). Nog niet via de app en inlog getest |
| Opslag op het toestel | 🟡 gebouwd, nog niet op een toestel gecontroleerd | Op iOS en Android worden de gezinsgegevens versleuteld opgeslagen (XChaCha20-Poly1305, `@noble/ciphers`). De sleutel (256 bit) wordt op het toestel gemaakt en staat alleen in de Keychain/Keystore (`expo-secure-store`), nooit naast de gegevens. Gegevens van oudere versies worden gelezen en bij de volgende opslag versleuteld. Gewijzigde of onleesbare gegevens worden herkend, bewaard en gemeld (unittests). In de webvoorvertoning is er geen sleutelopslag: daar blijft het onversleuteld. Android-back-up van app-gegevens staat uit (`allowBackup: false`), omdat de sleutel niet mee gaat in die back-up. Nog niet extern beoordeeld: geen claim "versleuteld" in communicatie tot dit op echte toestellen is gecontroleerd |
| Onleesbare opslag | ✅ | Wordt bewaard als kopie (`sameday:data:v1:unreadable`) en gemeld; nooit overschreven (getest) |
| API-sleutels | ✅ | Alleen de publieke *anon key* hoort in de app (via `EXPO_PUBLIC_…`). `.env` staat in `.gitignore`; er staan geen sleutels in de repository (gecontroleerd). De *service-role key* komt nooit in de app. Het Expo-token staat alleen als netwerkgeheim in de cloudomgeving |
| Minimale gegevens | ✅ | Geschatte leeftijd in plaats van een geboortedatum; verjaardag zonder jaar; geen achternaam of foto's |
| Exporteren | ✅ | JSON en leesbare tekst (getest) |
| Verwijderen | 🟡 | Alles op het toestel: ✅. Account en cloud: `delete_my_account()` in `0006` is voorbereid, maar niet getest |
| Optioneel delen | ✅ | Anonieme duimpjes-totalen staan **standaard uit** (opt-in). Bestaande installaties zijn eenmalig teruggezet; er werd nog nooit iets verstuurd |
| Meldingen | ✅ | Lokaal, zonder namen of antwoorden (getest per taal) |
| Delen van vragen | ✅ | Alleen de vraag, nooit antwoorden of namen (getest) |
| Marketing | ✅ | Geen gebruikersgegevens in marketing. De Social Media Manager leest alleen `brand/`, `docs/` en de generieke vragenbibliotheek; daarin staan geen gezinsgegevens |

### Controle database (vóór de bèta, op een staging-project)

> **Staging-project (2026-12-10):** een leeg Supabase-project "SameDay staging" (gratis plan, regio West EU/Ierland), alleen voor fictieve testgegevens. De eigenaar voert de migraties zelf uit in de SQL Editor met het script van `bash supabase/tests/bundle-staging.sh` (één transactie). Er staan geen databasesleutels in de repository of in de cloudomgeving. Voor echte gezinnen komt later een apart project.

> **Lokaal al gecontroleerd (2026-12-09):** `npm run test:db` zet een tijdelijke PostgreSQL 16-database op met een nagebootste Supabase-`auth`, voert `0001`–`0006` uit (en `0002`–`0006` nog een keer, om te zien dat ze herhaalbaar zijn) en test met fictieve accounts van twee gezinnen, een buitenstaander en een niet-ingelogde gebruiker. Alle pogingen tot inzage, wijziging of overname bij een ander gezin worden geweigerd; `delete_my_account()` en het verwijderen van een gezin laten geen rijen achter. Dit vervangt de controle op een echt Supabase-project niet: daar gelden de echte rollen, standaardrechten en Auth.

- [x] Migraties `0001`–`0006` op staging uitgevoerd (2026-12-10, in één transactie, zonder fouten).
- [x] Twee testgezinnen aanmaken en met elk account proberen de rijen van het andere gezin te lezen, wijzigen en verwijderen. Dat mislukt steeds (staging, 2026-12-10).
- [x] Een antwoord invoegen met een `entry_id` van het andere gezin: geweigerd door `0006` (staging).
- [x] Eén gezinslid met herinneringen verwijderen: geweigerd. Het hele gezin verwijderen: geslaagd, zonder achtergebleven rijen (staging).
- [ ] `delete_my_account()`: geen rijen en geen account meer over (staging ✅). Nog testen: dat inloggen daarna echt niet meer lukt (via de app) en dat een medebeheerder van een ander gezin diens gezin behoudt.
- [x] Inloggen op staging ingesteld (2026-12-10): e-mail met een code van 6 cijfers, 10 minuten geldig; minimale wachtwoordlengte 12 (wachtwoorden worden niet gebruikt). E-mails gaan voorlopig via een apart Gmail-account van SameDay (SMTP met app-wachtwoord, alleen opgeslagen in Supabase). Test: code komt aan.
- [ ] Vóór de lancering: eigen domein voor de afzender, en Google (Gmail) of de opvolger als verwerker in de privacyverklaring.
- [ ] Back-ups: hoe lang bewaart Supabase back-ups na verwijdering? Vermeld dat in de privacyverklaring.
- [x] Datalocatie: staging staat in een EU-regio (West EU/Ierland). Het latere project voor echte gezinnen ook in de EU.

## 3. Juridische vereisten per markt (in kaart, niet gecontroleerd)

| Markt / regel | Wat het vraagt (globaal) | Gevolg voor SameDay |
|---------------|--------------------------|---------------------|
| **EU / EER – AVG (GDPR)** | Grondslag, informatieplicht, rechten van betrokkenen (inzage, export, verwijdering), privacy by default, verwerkersovereenkomsten, mogelijk een DPIA | Grondslag: overeenkomst (de dienst) en toestemming voor optionele zaken. DPIA aanbevolen (kinderen, vrije tekst, religie). Verwerkersovereenkomsten met Supabase en Expo. Privacyverklaring in alle talen |
| **AVG art. 8 (kinderen)** | Toestemming van ouders bij kinderen onder 13–16 jaar (verschilt per land) | Kinderen hebben geen account; een ouder voert alles in. Vastleggen dat de ouder het account beheert en instemt namens het gezin |
| **AVG art. 9** | Bijzondere persoonsgegevens alleen met uitdrukkelijke toestemming | Tradities en vrije tekst: uitdrukkelijke toestemming vragen, of uitleggen dat dit optioneel is |
| **VK – UK GDPR en Age Appropriate Design Code** | Hoge privacy-standaard voor diensten die kinderen kunnen gebruiken | Standaard uit, geen profilering, duidelijke taal: past bij het ontwerp. Laten toetsen |
| **VS – COPPA** | Verifieerbare toestemming van ouders bij gegevens van kinderen onder 13 | Laten beoordelen of SameDay onder COPPA valt (de app wordt door ouders bediend, maar bevat antwoorden van kinderen). Eventueel ouderverificatie bij het aanmaken van een account |
| **VS – CCPA/CPRA en staatswetten** | Informatie, inzage, verwijdering, geen verkoop van gegevens | Geen verkoop of tracking; vermelden in de privacyverklaring |
| **Brazilië – LGPD** (pt) | Vergelijkbaar met de AVG; toestemming van ouders voor kinderen | Meenemen in de privacyverklaring |
| **Turkije – KVKK** (tr) | Informatieplicht, uitdrukkelijke toestemming, regels voor doorgifte naar het buitenland | Doorgifte naar de EU-regio laten toetsen |
| **Apple App Store** | Privacy-labels, verplichte accountverwijdering in de app, een privacybeleid-URL, Sign in with Apple bij inloggen via andere diensten, regels voor de Kids Category | Labels invullen. Accountverwijdering is voorbereid (`0006`). Sign in with Apple aanbieden als Google-login er komt. Niet in de Kids Category (bedoeld voor kinderen alleen) |
| **Google Play** | Data safety-formulier, beleid voor gezinnen bij doelgroep kinderen, accountverwijdering ook via een weblink | Data safety invullen; doelgroep "volwassenen/ouders" kiezen en laten toetsen; een webpagina om het verwijderen van een account aan te vragen |
| **ePrivacy / meldingen** | Toestemming voor meldingen | Al geregeld: meldingen staan standaard uit en de app vraagt pas om toestemming als een ouder ze aanzet |

## 4. Benodigde documenten en toestemmingen

- [ ] **Privacyverklaring**, definitief, in 8 talen, ook online (URL voor de stores). Er is een concept in de app (gemarkeerd).
  - Besluit eigenaar (12 december 2026): voor de bèta zonder cloud keurt de eigenaar de tekst zelf goed, zonder betaalde controle. Vóór cloud voor echte gezinnen en vóór het abonnement volgt één gerichte toets door een privacyjurist.
  - De webpagina staat klaar in `site/privacy/` (8 talen, gemaakt uit dezelfde teksten als de app). Online via GitHub Pages sinds 12-12-2026: https://yvovdtol.github.io/sameday-app/privacy/ en https://yvovdtol.github.io/sameday-app/terms/ (workflow `.github/workflows/pages.yml`, alleen vanaf main). De verantwoordelijke, de versie en de datum staan in `src/config/legal.ts`; het contactadres (sameday.familyapp@gmail.com) staat in `src/config/links.ts` en verschijnt ook in de voorwaarden in de app.
  - **Versie 1.3 (concept, 17 december 2026):** nieuw kopje "Antwoorden inspreken": toestemming voor microfoon (en op iPhone spraakherkenning) pas bij de eerste tik; herkenning op het toestel zelf, zonder online dienst; geen geluid bewaard; wij ontvangen geen geluid of tekst; spraakherkenning hoort bij het besturingssysteem van Google of Apple. Of het op elk toestel volledig offline werkt staat als ‘nog te bevestigen’. Bestaande gebruikers geven opnieuw akkoord via de kaart op Vandaag. Online staat 1.3 pas na samenvoegen in `main`.
  - **Versie 1.2 (concept, 12 december 2026):** nieuw hoofdstuk "Back-up en herstel" (versleuteld bestand dat het gezin zelf bewaart, herstelcode alleen op het toestel, vergeten code niet te herstellen); leeftijdscategorieën; voorwaarden: back-up en herstel blijven gratis. Commerciële voorwaarden staan als niet-actief concept in `docs/VOORWAARDEN-COMMERCIEEL-CONCEPT.md`; winkelregels en open vragen in `docs/ABONNEMENT-EN-WINKELS.md`.
  - **Versie 1.1 (concept, 12 december 2026):** geen grondslag voor gegevens op het toestel zolang de rol niet vaststaat (art. 9-analyse in `docs/PRIVACY-VERWERKINGEN.md` §3); Expo-verwerking bij oude installaties loopt door tot bijwerken of verwijderen; verplicht/vrijwillig, geautomatiseerde besluitvorming, behandeling van verzoeken, kinderen mogen zelf contact opnemen; GitHub Pages; diensten van het toestel; vertalingen gemarkeerd als niet onafhankelijk gecontroleerd.
  - Versie 1.0 (ter eindcontrole, 12 december 2026): bewaartermijnen, grondslagen, ontvangers en doorgiften per verwerking. Zie `docs/PRIVACY-VERWERKINGEN.md` voor het register, de belangenafwegingen en het bewaarbeleid.
  - Eerder: versie 0.2 (concept, 12 december 2026) volgt de review: per verwerking doel, rol en grondslag, afweging gerechtvaardigd belang, bewaartermijnen, rechten, klachtrecht, kinderen en ouders, uitleg voor kinderen. Onbevestigde punten staan in de tekst als ‘nog te bevestigen’.
  - Bèta- en productiebuilds vragen niet meer bij Expo naar updates (`SAMEDAY_UPDATES=off`). Alleen de preview-build en de eerste bèta-APK (build dd3ae9c4) doen dat nog, **bij elke start, tot ze zijn bijgewerkt of verwijderd**; die sturen een willekeurig installatienummer (EAS-Client-ID), platform, appversie, update-ID's, het IP-adres en na een vastloper een foutmelding van hoogstens 1024 tekens mee. Laat toetsen of Expo voor deze gegevens verwerker is (ToS 3.2), en of het installatienummer onder de cookieregel (art. 11.7a Telecommunicatiewet) valt.
- [ ] **Gebruiksvoorwaarden**, definitief, met de verantwoordelijke organisatie en contactgegevens. Er is een concept in de app (versie 1.2), met een uitdrukkelijke akkoordknop.
- [x] **Testafspraak** voor volwassen testers (concept): `docs/TESTAFSPRAAK.md`.
- [ ] **Toestemmingsmomenten:**
  - bij het aanmaken van een account (voorwaarden en privacy);
  - bij het optioneel delen (al aanwezig);
  - bij meldingen (al aanwezig);
  - bij bijzondere persoonsgegevens (tradities), nog te ontwerpen.
- [ ] **Verwerkersovereenkomsten** met Supabase en Expo (EAS Update). Kies EU-hosting waar mogelijk.
- [ ] **DPIA** (risicoanalyse). Toets of die nodig is: `docs/DPIA-TOETS.md` (niet voor de bèta; mogelijk wel vóór de openbare lancering).
- [x] **Verwerkingsregister** (AVG art. 30), beknopt: `docs/PRIVACY-VERWERKINGEN.md` §1.
- [x] **Procedure voor datalekken** (concept): `docs/DATALEK-PROTOCOL.md`. Contactadres: sameday.familyapp@gmail.com.
- [x] **Licenties** (inventaris en scherm in de app): `docs/LICENTIES.md`. Open: native Android-bibliotheken.
- [ ] **Bewaartermijnen**, inclusief back-ups.
- [ ] **Store-formulieren:** Apple-privacylabels, Google Data safety, leeftijdsclassificatie.

## 5. Niet doen
- Geen persoonlijke antwoorden, namen of hoogtepunten gebruiken voor marketing, training of statistiek.
- Geen privacy- of veiligheidsclaims in de app of op social media die hier niet als ✅ staan.
- Conceptteksten niet als definitief of gecontroleerd presenteren.
