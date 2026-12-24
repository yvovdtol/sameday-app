# Projectbesluiten (definitief)

> Vastgesteld door de eigenaar op 12 december 2026. **Elke ontwikkelopdracht moet hiermee in overeenstemming zijn.** Wijkt een opdracht af, meld dat dan eerst aan de eigenaar.
> Alleen de eigenaar wijzigt deze besluiten. Leg een wijziging vast met datum, onderaan in "Geschiedenis".

## 1. Architectuur: local-first, zonder account

| # | Besluit |
|---|---|
| A1 | **Geen verplichte accounts of registratie**, ook niet na de bèta. Geen e-mailadressen of wachtwoorden voor normaal gebruik |
| A2 | **Alle gezinsgegevens alleen lokaal en versleuteld:** gezinsleden, antwoorden, hoogtepunten, instellingen en terugblikken |
| A3 | **Geen centrale database met gezinsgegevens.** Supabase wordt niet geactiveerd voor gezinsgegevens. De bestaande cloudcode (alleen testprofiel) is bevroren en wordt niet verder ontwikkeld |
| A4 | **Geen tracking, analyse-SDK's of advertenties** |
| A5 | **Leeftijdscategorieën waar dat kan.** Volwassenen: geen leeftijd. Tieners (13-17): de categorie. Kinderen (tot en met 12): leeftijd in jaren, omdat de vragen per jaar verschillen (drempels 3 tot en met 12) |
| A6 | **Bestaande functies blijven,** en bestaande gebruikers houden hun herinneringen bij elke update |

## 2. Back-up en herstel

| # | Besluit |
|---|---|
| B1 | Versleutelde back-up en herstel horen bij versie 1.0, vóór de officiële lancering. **Altijd gratis** |
| B2 | Het gezin bewaart het back-upbestand zelf (Google Drive, iCloud, OneDrive, computer). SameDay heeft geen toegang tot die opslag of de inhoud |
| B3 | Beveiligd met een **herstelcode** en bewezen cryptografie (scrypt + XChaCha20-Poly1305). SameDay kan een vergeten code niet terughalen |
| B4 | Werkt tussen Android en iOS. Versiebeheer: oude back-ups blijven in nieuwe appversies te importeren |
| B5 | Integriteit wordt gecontroleerd vóór er iets wordt overschreven. Een mislukte import laat de bestaande gegevens intact |
| B6 | Onder Instellingen een rustig onderdeel "Back-up en herstel" met de datum van de laatste back-up, een optionele maandelijkse herinnering en een subtiele melding als het lang geleden is |

## 3. Verdienmodel

| # | Besluit |
|---|---|
| V1 | **Bèta: gratis.** Betalingen en abonnementen worden pas geactiveerd na een apart besluit van de eigenaar |
| V2 | Na de lancering: **14 dagen gratis proberen vanaf het eerste gebruik**, met de volledige app |
| V3 | Daarna **één abonnement** voor de volledige app. Geen freemium, geen losse vragenbundels, geen premiumlagen, geen advertenties |
| V4 | Betalen en beheren via **Apple en Google**. Geen SameDay-account. Prijs en perioden volgen later |
| V5 | Geen automatische betaalverplichting zonder voorafgaande uitdrukkelijke instemming |
| V6 | **Zonder abonnement blijven herinneringen van het gezin:** bekijken, exporteren, back-up maken, herstellen en verwijderen blijft altijd mogelijk. Een abonnement is nodig voor nieuwe momenten en de gespreksfuncties |
| V7 | **Gezinsgegevens worden nooit automatisch verwijderd** omdat een proef of abonnement is afgelopen |

## 4. Proefperiode

| # | Besluit |
|---|---|
| P1 | De oorspronkelijke startdatum van de proef staat lokaal en gaat beveiligd mee in elke back-up |
| P2 | Een import laat de proef **nooit** opnieuw beginnen of langer duren: de vroegste startdatum wint |
| P3 | De abonnementsstatus komt alleen van Apple of Google. **Een back-up geeft nooit betaalde toegang** |
| P4 | Een volledig schone installatie zonder back-up kan opnieuw een proef geven. Dat is aanvaard |
| P5 | **Geen identificatie- of trackingsysteem**: geen apparaat-ID's, geen account, geen server die proeven bijhoudt |
| P6 | Redelijke bescherming tegen terugzetten van de klok en aangepaste bestanden, zonder ingewikkelde architectuur |

## 5. Wat dit technisch betekent (stand 12 december 2026)

- **Opslag:** `src/services/repositories/localRepository.ts` (versleuteld, sleutel alleen op dit toestel).
- **Back-up:** `src/domain/backup.ts` (formaat, controle, migratie) en `src/services/backup/` (versleuteling, herstelcode, bestanden). Beschrijving: `docs/ARCHITECTURE.md` → "Back-up en herstel".
- **Toegang:** `src/domain/access.ts` en `src/config/commerce.ts` (`enabled: false`). Met `enabled: false` is alles gratis en wordt er geen proef gestart.

### Abonnement zonder account: wat wel en niet kan

| Situatie | Hoe het werkt zonder SameDay-account | Beperking |
|---|---|---|
| Herinstallatie, zelfde platform | "Aankopen herstellen" vraagt Apple (StoreKit) of Google Play Billing welke abonnementen bij het Apple ID of Google-account horen | Werkt alleen met hetzelfde Apple ID of Google-account |
| Nieuwe telefoon, zelfde platform | Idem, plus de back-up voor de herinneringen | – |
| **Overstap Android ↔ iOS** | Herinneringen gaan mee via de back-up. Het **abonnement niet**: Apple en Google kennen elkaars abonnementen niet | Opzeggen op het oude platform, opnieuw afsluiten op het nieuwe. Overdragen kan alleen met een eigen server of account (of een dienst als RevenueCat met een vaste gebruikers-ID). Dat past niet bij A1, A3 en P5. **Aanvaarde beperking**, uitleggen in de voorwaarden |
| Offline | De app onthoudt de laatst bevestigde einddatum van het abonnement en controleert opnieuw zodra er verbinding is | Korte periode zonder controle; aanvaardbaar |
| Echtheid van de aankoop | Apple (StoreKit 2) levert ondertekende transacties die op het toestel te controleren zijn. Bij Google is serverside controle de aanbevolen route | Zonder eigen server is controle bij Google zwakker. Aanvaard risico, of later een kleine stateless controlefunctie zonder gegevensopslag (eigen besluit) |
| Proef na een schone installatie | Opnieuw 14 dagen | Aanvaard (P4) |
| Klok terugzetten | De app onthoudt het laatst geziene tijdstip en rekent nooit met een eerder tijdstip | Klok vooruit zetten vóór het eerste gebruik kan de proef niet verlengen; wel verkorten |
| Aangepaste back-up | Het tijdstip zit versleuteld en geauthenticeerd in de back-up, met de herstelcode van het gezin. Wie de code heeft, kan in theorie een eigen back-up maken met een latere startdatum | Dat levert hooguit een nieuwe proef op, net als een schone installatie (P4). Geen extra maatregel |
| Proef via de winkel | Niet gebruikt: de proef begint bij het eerste gebruik, zonder betaalgegevens. Een gratis proef van Apple of Google zou pas starten bij het afsluiten van een abonnement | **Open vraag:** Apple-richtlijn 3.1.1 noemt een gratis proefperiode in de app alleen voor apps *zonder* abonnement; 3.1.2 kent voor abonnementen de gratis proef via de App Store. Of een eigen proef van 14 dagen vóór een abonnement mag, moet vóór de lancering worden nagevraagd (zie `docs/ABONNEMENT-EN-WINKELS.md` §2). De Google-beleidspagina's waren niet bereikbaar |

### Besluiten van de eigenaar (24 december 2026)

| Onderwerp | Besluit | Gevolg |
|---|---|---|
| Android bij de openbare lancering | **Meteen met abonnement**, zelfde proef en prijs als iPhone. Vervangt "Android blijft voorlopig de gratis bèta" | `src/config/commerce.ts` bevat nu ook `android`. De gesloten test blijft gratis via het profiel `playtest` |

### Besluiten van de eigenaar (20 december 2026)

| Onderwerp | Besluit | Gevolg |
|---|---|---|
| Wanneer het abonnementsscherm verschijnt | **Het eerste gesprek is gratis.** Een gezin doet eerst één avond helemaal (vraag, antwoorden, hoogtepunten van die dag); pas bij het volgende moment verschijnt het scherm met de gratis proef van Apple. Geen abonnementskaart op Vandaag; het abonnement staat in Instellingen | `inFirstConversation` in `src/domain/access.ts`, gebruikt door `useMomentsGate`. Herinneringen blijven altijd zichtbaar (V6) |

### Besluiten van de eigenaar (19 december 2026)

| Onderwerp | Besluit | Gevolg |
|---|---|---|
| Abonnement bij de eerste App Store-versie | **Ja: de iPhone-app komt meteen met abonnement** (V1 vervalt voor iOS). Android blijft voorlopig de gratis bèta | `EXPO_PUBLIC_COMMERCE=1` in het EAS-profiel `production`, alleen actief op iOS (`src/config/commerce.ts`). Vraagt KvK, handelaarsstatus, betaalovereenkomst bij Apple: zie `docs/APP-STORE.md` |
| Account en adres bij Apple | **Persoonlijk account (Individual), handelaar met het eigen woonadres** (besluit 19-12-2026). Geen correspondentieadres, geen gratis lancering eerst | Apple toont naam, woonadres, telefoon en e-mail in de EU-winkels. Bewust aanvaard. Bij een latere onderneming (rechtsvorm, eigen adres) de app overdragen of de gegevens bijwerken |
| Proefperiode | **De gratis proef van Apple en Google** (introductory offer van 14 dagen), niet de eigen proef van 12-12-2026. Vervangt V2 en P1–P4 voor zolang dit geldt | Betaalgegevens vooraf in het betaalscherm van de winkel; na 14 dagen start het abonnement vanzelf, tenzij opgezegd. Zeker toegestaan (Apple 3.1.2), dus geen open vraag meer bij de beoordeling. De eigen-proeflogica blijft in de code (`trialDays: 0`) |

### Besluiten van de eigenaar (12 december 2026, avond)

| Onderwerp | Besluit | Gevolg |
|---|---|---|
| Proefperiode | **Eigen proef van 14 dagen vanaf het eerste gebruik**, zonder betaalgegevens (zoals P1–P4). Daarna een melding dat verder gaan een abonnement van € 3,99 per maand vraagt | Er wordt **nooit automatisch** betaald: de melding biedt het abonnement aan; betalen gebeurt pas na uitdrukkelijke bevestiging in de winkel (V5). Herinneringen blijven zichtbaar (V6). Open vraag Apple 3.1.1/3.1.2 blijft: vóór de lancering navragen. Mag het niet, dan komt dit besluit terug bij de eigenaar |
| Prijs en periode | **€ 3,99 per maand, inclusief btw. Alleen een maandabonnement, geen jaarabonnement** | Bedrag in de winkels per land instellen; Apple en Google rekenen btw af |
| Delen met gezin (Apple Family Sharing) | **Nee** | Elk Apple ID een eigen abonnement. Uitleggen in de winkeltekst en de voorwaarden |
| Handelaarsstatus Google Play | **Tijdens de gratis bèta: niet-handelaar. Vóór betalingen een zakelijk adres regelen** (geen privéadres publiceren) | Zie `docs/GOOGLE-PLAY.md` §9 |
| Doelgroep Google Play | **Gemengd** (volwassenen en kinderen); gezinsbeleid van Google | Zie `docs/GOOGLE-PLAY.md` §4 |

## 6. Implementatieplan (deze ronde)

1. Besluiten vastleggen (dit document) en verwijzen vanuit `CLAUDE.md`.
2. Versleutelde back-up en herstel, met UI, herinnering, melding en tests.
3. Toegangslogica voor proef en abonnement, **uitgeschakeld**, met tests. Geen betaalbibliotheek, geen winkelproducten.
4. Leeftijdscategorieën met een migratie die geen herinneringen verliest.
5. Privacyverklaring en voorwaarden van de bèta bijwerken (8 talen); conceptvoorwaarden voor de commerciële versie apart in `docs/`.
6. Merkstrategie, roadmap, architectuur en Google Play / App Store bijwerken.

## Geschiedenis

- 12-12-2026: eerste vaststelling.
