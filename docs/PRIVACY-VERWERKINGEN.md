# Verwerkingen, belangenafwegingen en bewaarbeleid (intern)

> Hoort bij de privacyverklaring versie 1.0 (`src/config/legal.ts`), opgesteld op 12 december 2026 voor de gesloten Android-bèta.
>
> - Dit document is niet formeel juridisch getoetst.
> - De repository is openbaar, dus dit document is voor iedereen leesbaar. Er staan geen persoonsgegevens of geheimen in.
> - Werk het bij zodra een verwerking verandert, tegelijk met de teksten in `src/i18n/dictionaries/` (`legal.*`).

## 1. Verwerkingsregister (art. 30 AVG, beknopt)

Verantwoordelijke: Yvo van der Tol (SameDay). Contact: sameday.familyapp@gmail.com.

| # | Verwerking | Betrokkenen | Gegevens | Doel | Grondslag | Ontvangers | Doorgifte buiten de EER | Bewaartermijn |
|---|---|---|---|---|---|---|---|---|
| V1 | Lokale opslag in de app | Gezinsleden, ook kinderen | Namen of bijnamen, geschatte leeftijd, verjaardag (dag en maand), antwoorden, hoogtepunten, gekozen feestdagen en tradities, instellingen | De functies van de app leveren | Gerechtvaardigd belang (zie 2.1). Rol van SameDay: zie 3 | Geen. Alleen wat het gezin zelf deelt | Geen | Tot het gezin de gegevens of de app verwijdert |
| V2 | Ondersteuningsmails | Afzenders | E-mailadres, naam, inhoud, bijlagen | Vragen beantwoorden | Gerechtvaardigd belang (2.2) | Google (Gmail, zelfstandige partij) | Mogelijk, onder andere naar de VS (zie 4) | 6 maanden na afhandeling |
| V3 | Technische testfeedback | Testers | E-mailadres, naam, inhoud, schermafbeeldingen | Fouten vinden en de app verbeteren | Gerechtvaardigd belang (2.3) | Google (Gmail, Play Console) | Mogelijk (zie 4) | 6 maanden na afhandeling. Echt geanonimiseerde feedback mag langer blijven |
| V4 | Toegang tot de gesloten test | Testers | E-mailadres van het Google-account | De test uitvoeren | Uitvoering van de testafspraak, art. 6 lid 1 sub b (zie 2.4) | Google (Play Console, eventueel Google Groepen) | Mogelijk (zie 4) | Tot 30 dagen na afloop van de test |
| V5 | Gegevens in de Play Console | Testers en gebruikers | Installatiestatistieken, Android-crashgegevens (als de gebruiker die deelt), feedback via Play | Test volgen, fouten herstellen | Gerechtvaardigd belang (2.5) | Google | Volgens Google | Volgens Google |
| V6 | Update-controle bij Expo (alleen testversies van vóór 12-12-2026) | Gebruikers van die versies | Platform, appversie, update-ID's, EAS-Client-ID, IP-adres, foutmelding van hoogstens 1024 tekens na een vastloper | Testversies bijwerken | Gerechtvaardigd belang (2.6) | Expo (650 Industries, Inc.) | VS (DPF) | Volgens Expo: "reasonably necessary" |
| V7 | Ongevraagde gevoelige gegevens van kinderen (bijv. in een schermafbeelding) | Kinderen | Wat er toevallig in staat | Geen: niet gewenst | – | Google (Gmail) | Mogelijk | Zo snel mogelijk verwijderen |

## 2. Belangenafwegingen (gerechtvaardigd belang)

Per verwerking wordt beoordeeld:

- (a) het belang;
- (b) de noodzaak;
- (c) de afweging met de belangen van betrokkenen;
- (d) de waarborgen.

### 2.1 V1 – Lokale opslag in de app

- **(a) Belang:** het gezin kiest zelf voor de app en wil de functies gebruiken. Zonder opslag werkt de app niet.
- **(b) Noodzaak:**
  - minimale gegevens: geen achternaam, e-mail, foto, locatie of volledige geboortedatum;
  - een bijnaam of initiaal volstaat;
  - geloofsfeestdagen staan standaard uit.
- **(c) Afweging:**
  - De gegevens blijven op het toestel en SameDay heeft er geen toegang toe.
  - Kinderen zijn kwetsbaar en vrije tekst kan gevoelig zijn, maar het risico dat derden er onverwacht bij kunnen, is laag.
- **(d) Waarborgen:**
  - versleuteling;
  - geen back-up op Android;
  - wissen per antwoord, per gezinslid of alles;
  - export;
  - meedoen is vrijwillig;
  - de app wordt beheerd door een volwassene.
- **Conclusie:** aanvaardbaar.
- **Open vraag:** is "uitvoering van de overeenkomst" (de gebruiksvoorwaarden met de ouder) een betere grondslag? Kinderen zijn geen partij bij die overeenkomst; daarom is gekozen voor gerechtvaardigd belang.

### 2.2 V2 – Ondersteuningsmails

- **(a) Belang:** berichten beantwoorden die mensen zelf sturen.
- **(b) Noodzaak:** zonder e-mailadres is antwoorden niet mogelijk.
- **(c) Afweging:**
  - De afzender verwacht dit.
  - De gegevens worden alleen hiervoor gebruikt.
- **(d) Waarborgen:**
  - bewaartermijn van 6 maanden;
  - verzoek om geen kindergegevens te sturen;
  - verwijderen bij ontvangst van gevoelige kindergegevens.
- **Conclusie:** aanvaardbaar.

### 2.3 V3 – Technische testfeedback

- **(a) Belang:** een betrouwbare app op basis van meldingen.
- **(b) Noodzaak:** soms is contact nodig om een fout te begrijpen.
- **(c) Afweging:** de tester stuurt de feedback zelf en verwacht dat die wordt gebruikt.
- **(d) Waarborgen:**
  - 6 maanden;
  - anonimiseren voordat iets langer bewaard blijft (zie 5.2);
  - geen schermafbeeldingen met gezinsgegevens bewaren.
- **Conclusie:** aanvaardbaar.

### 2.4 V4 – E-mailadressen van testers

- **Beoordeling van uitvoering van de overeenkomst:**
  - De tester meldt zich aan en spreekt af mee te testen.
  - Google Play geeft alleen toegang aan opgegeven Google-accounts.
  - Het e-mailadres is dus noodzakelijk om de afspraak uit te voeren.
- **Voorwaarde:** de testafspraak is helder voor de tester. Daarvoor dienen de aanmeldtekst, de privacyverklaring en de voorwaarden.
- **Alternatief:** gerechtvaardigd belang. Dat geeft de tester een recht van bezwaar, maar praktisch maakt het weinig uit.
- **Conclusie:** art. 6 lid 1 sub b gekozen.
- **Open vraag:** volstaat een informele testafspraak met een particulier? Zie D2 in het overzicht van open vragen.

### 2.5 V5 – Gegevens in de Play Console

- **(a) Belang:** fouten opsporen.
- **(b) Noodzaak:** het gaat om technische gegevens die Google standaard laat zien.
- **(c) Afweging:** geen gezinsgegevens. Crashgegevens alleen als de gebruiker dat op het toestel toestaat.
- **(d) Waarborg:** gegevens niet exporteren of buiten de Play Console bewaren.
- **Conclusie:** aanvaardbaar.

### 2.6 V6 – Expo-updates (afgesloten verwerking)

- **(a) Belang:** testversies bijwerken.
- **(b) Noodzaak:**
  - Destijds nodig voor updates via de lucht.
  - Inmiddels uitgezet, omdat het niet nodig is voor een kleine bèta.
- **(c) Afweging:**
  - Alleen technische gegevens, plus een klein restrisico dat een foutmelding tekst bevat (zie 6).
  - Het ging om weinig toestellen: preview (eigenaar en Tanita) en de eerste bèta-APK.
- **(d) Waarborgen:**
  - uitgezet in bèta- en productiebuilds;
  - oude versies worden vervangen;
  - oude downloadlinks worden ingetrokken.
- **Conclusie:** aanvaardbaar voor het verleden. Niet opnieuw aanzetten zonder nieuwe toets.

## 3. Rol van SameDay bij uitsluitend lokale verwerking

- **Feiten:**
  - SameDay bepaalt het middel: wat de app vraagt, hoe hij opslaat en hoe gegevens te wissen zijn.
  - SameDay bepaalt ook mede het doel: een app voor gesprekken in het gezin.
  - SameDay heeft geen toegang tot de gegevens en ontvangt niets.
- **Overwegingen:**
  - Wie doel en middelen bepaalt, kan verwerkingsverantwoordelijke zijn, ook zonder toegang tot de gegevens. Zie de rechtspraak over gezamenlijke verantwoordelijkheid (Wirtschaftsakademie, Jehovan todistajat, Fashion ID).
  - Het gezin zelf valt waarschijnlijk onder de huishoudelijke uitzondering (art. 2 lid 2 onder c AVG).
  - Volgens overweging 18 geldt de AVG wel voor verantwoordelijken die de middelen leveren voor zulke huishoudelijke verwerking.
- **Gekozen houding:** SameDay neemt de plichten van een verwerkingsverantwoordelijke op zich en zegt dat ook in de privacyverklaring ("Onze rol bij de gegevens op jullie toestel"). Concreet:
  - privacy by design (art. 25);
  - beveiliging (art. 32);
  - informatie (art. 13);
  - rechten uitoefenbaar in de app zelf.
- Of dit juridisch zo is, staat als "nog te bevestigen" in de tekst.

## 4. Gmail als e-mailroute

- **Feiten:**
  - Een gewoon (consumenten-)Gmail-account biedt geen verwerkersovereenkomst; Google is daar geen verwerker.
  - Google verwerkt de e-mails onder het eigen privacybeleid als zelfstandige verwerkingsverantwoordelijke.
  - Google kan gegevens wereldwijd verwerken, onder meer in de VS. Google beroept zich op het DPF en op standaardcontractbepalingen.
- **Beoordeling:**
  - Een verantwoordelijke moet verwerkers onder een art. 28-overeenkomst brengen. Gebruikt hij een dienst waarbij de aanbieder zelf verantwoordelijke is, dan is er geen verwerker, maar een verstrekking aan een derde. Daarvoor moet er een grondslag zijn, en de betrokkene moet worden geïnformeerd.
  - **Grondslag voor de verstrekking:** gerechtvaardigd belang. E-mail is het gangbare kanaal en de afzender kiest zelf voor e-mail aan een Gmail-adres.
  - **Doorgifte:** de VS valt onder het adequaatheidsbesluit (DPF) voor gecertificeerde organisaties. Google LLC staat volgens Google op de DPF-lijst; zelf controleren op dataprivacyframework.gov (zie D3).
  - **Risico:** gering bij gewone correspondentie, hoger als er kindergegevens of schermafbeeldingen in zitten.
- **Conclusie:** Gmail voorlopig houden, onder deze voorwaarden:
  - alleen voor correspondentie;
  - geen gezinsgegevens opslaan;
  - gevoelige kindergegevens direct verwijderen;
  - bewaartermijnen naleven (5);
  - de privacyverklaring vermeldt Google als ontvanger en de mogelijke doorgifte.
- **Heroverwegen bij:**
  - groei van de bèta;
  - het abonnement;
  - een negatief juridisch oordeel.
- **Alternatief met een verwerkersovereenkomst:** Google Workspace (betaald, Cloud Data Processing Addendum) of een Europese aanbieder. Dat is een betaald abonnement, dus alleen met toestemming van de eigenaar.

## 5. Bewaarbeleid en naleving

### 5.1 Termijnen

| Gegevens | Termijn | Hoe nageleefd |
|---|---|---|
| Ondersteuningsmails | 6 maanden na afhandeling | Label `afgehandeld/JJJJ-MM` in Gmail bij afhandeling. Op de eerste werkdag van elke maand het label van 7 maanden terug verwijderen en de prullenbak legen |
| Testfeedback | 6 maanden na afhandeling | Hetzelfde, label `feedback/JJJJ-MM`. Wat langer nodig is, eerst anonimiseren (5.2) en in `docs/` of een issue zetten, zonder namen of e-mailadressen |
| E-mailadressen van testers | Tot 30 dagen na afloop van de test | Einddatum van de test in de agenda zetten. Binnen 30 dagen daarna de testerslijst in de Play Console en de eventuele Google Groep leegmaken, en de aanmeldmails verwijderen. Stopt een tester eerder: binnen dezelfde termijn verwijderen |
| Gevoelige kindergegevens (ongevraagd) | Zo snel mogelijk | Direct na lezen: de mail verwijderen of de bijlage weghalen, de prullenbak legen, antwoorden zonder citaat en zo nodig vragen om het niet meer te sturen |
| Echt geanonimiseerde feedback | Langer toegestaan | Alleen als niets meer naar een persoon te herleiden is (5.2) |

### 5.2 Wanneer is feedback geanonimiseerd?

Alle onderstaande punten zijn verwijderd:

- naam;
- e-mailadres;
- datum en tijd van de melding;
- toesteltype als dat herleidbaar is;
- schermafbeeldingen;
- citaten met namen of antwoorden.

Ook moet uitgesloten zijn dat de melding in combinatie met andere informatie nog naar één gezin wijst. Wat overblijft, is bijvoorbeeld: "Knop X valt op een smal scherm buiten beeld."

### 5.3 Haalbaarheid

- Het volume is laag: een gesloten bèta met enkele gezinnen. Handmatige naleving met een maandelijkse herinnering is haalbaar.
- **Gmail:**
  - verwijderde berichten blijven tot 30 dagen in de prullenbak, tenzij die met de hand wordt geleegd;
  - Google kan nog enige tijd kopieën in back-ups hebben;
  - dat staat in de privacyverklaring ("na verwijdering kan een kopie nog korte tijd … staan").
- **Play Console:** de bewaartermijn van statistieken en crashgegevens bepaalt Google zelf. SameDay kan die niet korter maken, maar exporteert ze niet.
- **Expo (V6):** de bewaartermijn bepaalt Expo. Er komen geen nieuwe gegevens meer bij, zodra de oude versies vervangen zijn.

### 5.4 Uitzonderingen

- **Wettelijke plicht:** zolang de wet langer bewaren voorschrijft. Voor deze verwerkingen is er nu geen bekend.
- **Geschil of klacht:** zolang nodig om die af te handelen, daarna verwijderen.
- **AVG-verzoek:** het verzoek en het antwoord bewaren zolang nodig om te kunnen aantonen dat het verzoek is afgehandeld. Voorstel: 1 jaar na afhandeling (nog te bevestigen).
- **Beveiligingsincident:** documentatie van een datalek (art. 33 lid 5) zonder onnodige persoonsgegevens.

## 6. Kunnen foutmeldingen van oudere versies persoonsgegevens bevatten?

- **Mechanisme:** expo-updates stuurt `Expo-Fatal-Error` mee als de vorige start vastliep, met hoogstens 1024 tekens van het foutbericht en de stack.
- **Inhoud:**
  - normaal de foutsoort, het bericht en bestands- en regelnummers uit de JS-bundel;
  - de app zet zelf geen gebruikersgegevens in foutberichten;
  - opslagfouten zijn generiek ("key missing", niet te ontsleutelen);
  - React- en React Native-fouten noemen namen van componenten of eigenschappen, geen waarden.
- **Restrisico:**
  - Een fout in een bibliotheek of in de JavaScript-engine kan een stukje invoer citeren, bijvoorbeeld een parse-fout met een fragment.
  - Gezinsgegevens worden versleuteld opgeslagen en pas na ontsleutelen geparst, dus dat zou alleen bij een bug kunnen.
  - Een stack-trace kan bestandspaden bevatten. Op Android zijn dat app-paden zonder gebruikersnaam.
- **Conclusie:** onwaarschijnlijk, maar niet uit te sluiten. De privacyverklaring zegt precies dat.

## 7. Vragenbibliotheek en bijzondere persoonsgegevens

- **Controle (12-12-2026):** alle 101 vragen, de vervolgvragen en de varianten voor jonge kinderen (Nederlandse tekst) doorzocht op de onderwerpen van art. 9 AVG:
  - gezondheid;
  - geloof;
  - ras of etnische afkomst;
  - politieke voorkeur;
  - vakbond;
  - seksualiteit;
  - genetische en biometrische gegevens.
- **Uitkomst:**
  - Geen enkele vraag vraagt naar een bijzonder persoonsgegeven.
  - Emotionele vragen ("Wat helpt jou als je verdrietig bent?") gaan over gevoelens, niet over gezondheid.
  - **Feestdagvragen:**
    - Bij Kerstmis en het Suikerfeest hoort een vraag over die feestdag.
    - Die verschijnt alleen als het gezin die traditie zelf aanzet. Religieuze tradities staan standaard uit en worden nooit uit het land afgeleid (`src/data/demoFamily.ts`).
    - De keuze zelf kan iets zeggen over geloof. Ze blijft op het toestel en staat in de privacyverklaring.
  - **Vrije tekst:** het gezin kan alles opschrijven. Dat valt niet te voorkomen, blijft lokaal en staat in de privacyverklaring.
- **Aanbeveling:**
  - Herhaal deze controle bij elke uitbreiding van de vragenbibliotheek.
  - Controleer ook de vertalingen, want de controle hierboven is op de Nederlandse tekst gedaan.

## 8. Aanvaarding van de voorwaarden

- **Welkomstscherm:** "Door verder te gaan, ga je akkoord met de gebruiksvoorwaarden. Lees ook de privacyverklaring."
  - Beide teksten zijn met een link te openen vóór er iets wordt ingevuld.
  - Er is geen AVG-toestemmingsvakje: de privacyverklaring is informatie, geen toestemming.
- **Vastleggen:** de app legt lokaal vast welke versie geldt (`settings.termsVersion`).
- **Bij een nieuwe versie:** testers die de app al gebruiken, zien eenmalig een melding op het scherm Vandaag, met "Lezen" en "Begrepen".
- **Open vraag:** volstaat dit (browsewrap met melding), of is een actieve klik nodig? Zie D8.
