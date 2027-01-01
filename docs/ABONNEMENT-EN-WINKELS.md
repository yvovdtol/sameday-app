# Proefperiode, abonnement en de winkels (intern onderzoek)

> Stand: 12 december 2026. Hoort bij de besluiten V1–V7 en P1–P6 in `docs/PROJECTBESLUITEN.md`.
> **Betalingen en abonnementen zijn niet actief** (`src/config/commerce.ts` → `enabled: false`). Dit document is geen juridisch advies: punten met *te controleren* moeten vóór de lancering door een deskundige worden bevestigd.

## 1. Technische mogelijkheden zonder account

Zie de tabel in `docs/PROJECTBESLUITEN.md` §5. Kort:

- **Herstel van aankopen** gaat via het Apple ID of Google-account van de ouder, niet via SameDay. Daarvoor is geen SameDay-account nodig.
- **Android ↔ iOS:** de herinneringen gaan mee via de back-up, het abonnement niet. Dat is een **aanvaarde beperking** (opzeggen op het oude platform, opnieuw afsluiten op het nieuwe). Uitleggen in de voorwaarden en in de app.
- **Proefperiode:** de app bewaart het begin van de proef en het laatst geziene tijdstip, versleuteld en alleen op het toestel, en neemt ze mee in de back-up. Een herstel verlengt of herstart de proef nooit (vroegste begin wint). Een schone installatie zonder back-up krijgt een nieuwe proef (P4, aanvaard).
- **Geen identificatie:** geen apparaat-ID, advertentie-ID, vingerafdruk of server. Daardoor is misbruik (steeds opnieuw installeren) niet te voorkomen; dat is aanvaard.
- **Echtheid van aankopen:** StoreKit 2 levert ondertekende transacties die op het toestel te controleren zijn. Voor Google raadt de documentatie controle via de Google Play Developer API aan, dus met een server. Zonder server is de controle bij Google zwakker (aanvaard risico, of later een kleine controlefunctie zonder gegevensopslag: eigen besluit van de eigenaar).

## 2. Regels van Apple en Google

Nagelezen op 12 december 2026 (officiële pagina's). Wat niet bereikbaar was, staat als *niet gecontroleerd*.

| Onderwerp | Wat de bron zegt | Gevolg voor SameDay |
|---|---|---|
| Apple 3.1.1: herstellen | Apps moeten een herstelmogelijkheid hebben voor herstelbare aankopen | Knop "Aankopen herstellen" op het abonnementsscherm |
| Apple 3.1.1: proef in de app | "Non-subscription apps may offer a free time-based trial period"; de duur moet vooraf duidelijk zijn | Geldt letterlijk voor apps **zonder** abonnement. **Open vraag:** mag SameDay vóór een abonnement een eigen proef van 14 dagen geven? Alternatief: de gratis proef van de App Store (introductory offer) gebruiken, die pas begint bij het afsluiten, met betaalgegevens. Navragen bij Apple of een specialist, vóór de bouw |
| Apple 3.1.2: abonnementen | Periode minstens 7 dagen; een gratis proef is toegestaan; vóór het afsluiten duidelijk maken wat de klant krijgt voor de prijs | Abonnementsscherm met prijs, periode, verlenging en wat inbegrepen is |
| Apple, pagina Subscriptions | Bij een proef duidelijk tonen hoe lang die duurt en wat daarna wordt gerekend; het aanmeldscherm moet een manier bieden om aankopen te herstellen; Delen met gezin kan per abonnement worden aangezet en is niet terug te draaien | Delen met gezin is een eigen keuze van de eigenaar. Past bij een gezinsapp, maar eerst beslissen |
| Apple 5.1.1(v): account | Zonder belangrijke accountfuncties moet de app zonder inloggen werken | Past bij A1 (geen account) |
| Apple 1.3: Kids-categorie | Geen links naar buiten, geen aankoopmogelijkheden en geen afleiding voor kinderen; geen analyse of advertenties van derden | **Niet** in de Kids-categorie plaatsen: de app is voor ouders, samen met het gezin (gemengde doelgroep). Abonnementsschermen alleen in een ouderdeel |
| Google Play Billing: proef | Volgens de documentatie kan de Play Console een gratis proef beperken tot één per app | De eigen proef van 14 dagen staat los van een Google-proef; zelfde open vraag als bij Apple (zie hieronder) |
| Google Play Billing: bevestigen | Aankopen moeten worden bevestigd (`acknowledgePurchase`); de status is op te vragen met `queryPurchasesAsync()` | Onderdeel van de bouw; zonder bevestiging draait Google de aankoop terug |
| Google Play-betalingsbeleid | **Niet gecontroleerd:** support.google.com was niet bereikbaar | Vóór de bouw nalezen: verplicht gebruik van Google Play Billing voor digitale abonnementen, en de regels voor het tonen van een proef |

## 3. Wat er juridisch verandert door local-first

### Risico's die verdwijnen of kleiner worden
- **Geen centrale database met gezinsgegevens:** geen kans op een groot datalek bij SameDay, geen verwerkersovereenkomst met een databasepartij, geen doorgifte van gezinsgegevens naar derde landen.
- **Geen account:** geen e-mailadressen of wachtwoorden van gebruikers, geen accountverwijdering via een server, geen inlogfraude.
- **Back-up bij het gezin zelf:** SameDay ontvangt geen back-ups. Een verloren telefoon betekent niet langer dat alles weg is, en SameDay hoeft geen back-ups te bewaren of te wissen.
- **Leeftijdscategorieën:** minder exacte leeftijden (geen leeftijd van volwassenen, geen referentiedatum van tieners): minder gegevens per gezin (dataminimalisatie, art. 5 lid 1 sub c AVG).

### Wat blijft
- **AVG voor wat SameDay wél ontvangt:** e-mail en testfeedback, testers in Google Play, gegevens in de Play Console, oude Expo-updates en de website (`docs/PRIVACY-VERWERKINGEN.md`).
- **Beoordeling van de lokale verwerking:** de rol van SameDay bij gegevens die alleen op het toestel staan (§3 van `docs/PRIVACY-VERWERKINGEN.md`) en artikel 9 AVG blijven open. Ook bij local-first ontwerpt SameDay hoe de app gegevens verwerkt; privacy door ontwerp (art. 25 AVG) blijft dus het uitgangspunt.
- **Het abonnement voegt verwerkingen toe:** Apple en Google verwerken betaal- en abonnementsgegevens als zelfstandige partijen. SameDay ziet in de winkelconsoles financiële rapporten en mogelijk transactiegegevens. De app ontvangt van de winkel de status van het abonnement op het toestel. Dit moet in een nieuwe privacyverklaring vóór de lancering, met grondslag (uitvoering van de overeenkomst) en bewaartermijnen (fiscale bewaarplicht 7 jaar voor administratie die bij SameDay zelf ligt: *te controleren*).

## 4. Consumentenrecht (EU), voor de commerciële voorwaarden

*Alles in deze paragraaf te laten controleren door een jurist voordat er betaald kan worden.*

- **Wie verkoopt:** bij aankopen in de App Store en Google Play treden Apple en Google op als verkoper of tussenpersoon richting de consument (rol per land verschillend: *te controleren* in de overeenkomsten voor betaalde apps). Betalingen, facturen, opzeggen en terugbetalingen lopen via hen.
- **Herroepingsrecht bij digitale inhoud en diensten** (Richtlijn 2011/83/EU, art. 9 en 16): een consument heeft in beginsel 14 dagen bedenktijd. Bij digitale inhoud kan dat recht vervallen na uitdrukkelijke toestemming en erkenning. Voor een abonnement als digitale dienst gelden aparte regels. Hoe dit via Apple en Google precies werkt: *te controleren*.
- **Automatische verlenging en proefperiode:** vooraf duidelijk de prijs, de periode, de verlenging en hoe je opzegt; geen betaalverplichting zonder uitdrukkelijke, voorafgaande toestemming (besluit V5; ook art. 8 lid 2 Richtlijn 2011/83/EU: knop met "betalingsverplichting" of iets vergelijkbaars). Bij Apple en Google regelt de winkel het bevestigen van de betaling.
- **Opzeggen:** via de abonnementsinstellingen van Apple of Google. Nederland: stilzwijgend verlengde overeenkomsten zijn na de eerste periode maandelijks opzegbaar (art. 7:236 BW, *te controleren* voor abonnementen via een winkel).
- **Na afloop:** herinneringen blijven altijd te bekijken, exporteren, back-uppen en verwijderen (V6). Dit voorkomt dat gegevens als "gijzeling" worden gebruikt.
- **Digitale-inhoudsrichtlijn (EU) 2019/770:** conformiteit, updates en wijzigingen van een betaalde app: *te controleren*.
- **Prijsaanduiding en handelaar:** de eigenaar moet als handelaar herkenbaar zijn (naam, adres, contact: zie `docs/GOOGLE-PLAY.md` §9). Een adres publiceren alleen met toestemming van de eigenaar.

## 5. Wettelijke verplichtingen en aanbevolen voorzorgen

| Wettelijk verplicht (voor zover nu te overzien) | Aanbevolen voorzorg |
|---|---|
| Privacyverklaring die alle verwerkingen noemt, ook back-up en abonnement (art. 13 AVG) | Back-upfunctie op echte toestellen laten testen vóór de lancering |
| Rechten van betrokkenen kunnen uitvoeren voor gegevens die SameDay ontvangt | Versleuteling (scrypt + XChaCha20-Poly1305) extern laten beoordelen |
| Dataminimalisatie en privacy door ontwerp (art. 5 en 25 AVG) | Gerichte toets door een privacyjurist op kinderen en abonnement (al besloten in `docs/ROADMAP.md`) |
| Precontractuele informatie, herroepingsrecht, uitdrukkelijke betaaltoestemming (Richtlijn 2011/83/EU) | Duidelijk uitleggen dat een vergeten herstelcode niet te herstellen is (gebeurt in de app) |
| Handelaarsgegevens in de winkels (DSA, consumentenrecht) | Niet in de Kids-categorie (Apple) en geen aankopen in kinderschermen |
| Regels van Apple en Google voor abonnementen (contractueel, geen wet) | De Google-beleidspagina's nalezen zodra ze bereikbaar zijn |

## 6. Open vragen vóór de lancering

1. ~~Mag een eigen proef van 14 dagen vóór een abonnement?~~ **Niet meer nodig: de eigenaar kiest op 19-12-2026 de gratis proef van Apple en Google** (introductory offer). Oorspronkelijk: de eigen proef (12-12-2026). Concepttekst voor Apple: `docs/APPLE-REVIEW-PROEF.md`. Mag het niet, dan beslist de eigenaar opnieuw.
2. ~~Delen met gezin aanzetten?~~ **Besloten: nee** (12-12-2026).
3. Een kleine controlefunctie voor Google-aankopen, zonder opslag van gegevens, of het risico aanvaarden?
4. Rol van Apple en Google als verkoper per land, en wat dat betekent voor het herroepingsrecht en terugbetalingen.
5. ~~Prijs en periodes~~ **Besloten: € 3,99 per maand, geen jaarabonnement** (12-12-2026).

## 7. Aanbiedingen en codes (31 december 2026)

Handleiding voor de eigenaar: https://claude.ai/artifact/8ASRTEwzU6uQs81fZTyoqQ. Nagelezen op developer.apple.com en developer.android.com; de helppagina's van Google Play alleen via zoekresultaten.

| | Apple (offer codes) | Google Play (promotiecodes) |
|---|---|---|
| Gedeelde code | Ja, maximum 500 tot 25.000 in vaste stappen (gezien in App Store Connect op 1-1-2027) | Ja, maar minimaal 2.000 inwisselingen, alleen in de app en alleen voor wie nooit abonnee was |
| Unieke codes | 500 tot 25.000 per keer, hooguit 6 maanden geldig | Tot 10.000 per kwartaal per abonnement, in de app en via een link |
| Gratis periode | Onder meer 1, 2, 3 of 6 maanden | 3 tot 90 dagen |
| Samen met de proef van 14 dagen | Instelbaar; voor Founding Families: niet stapelen | De code vervangt de proef |

- De code werkt ook zonder app-update: de app vraagt bij starten en terugkomen de status aan de winkel.
- Google koppelt een promotiecode aan het basisabonnement dat achterwaarts compatibel is: `monthly` moet dat zijn.
