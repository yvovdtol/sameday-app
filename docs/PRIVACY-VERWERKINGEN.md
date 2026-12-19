# Verwerkingen, rolbepaling, belangenafwegingen en bewaarbeleid (intern)

> Hoort bij de privacyverklaring en gebruiksvoorwaarden **versie 1.1** (`src/config/legal.ts`), opgesteld op 12 december 2026 voor de gesloten Android-bèta.
>
> - **Concept.** Dit document is niet formeel juridisch getoetst. Conclusies met **[jurist]** moeten door een jurist worden beoordeeld; **[eigenaar]** is een besluit van de eigenaar.
> - De repository is openbaar, dus dit document is voor iedereen leesbaar. Er staan geen persoonsgegevens of geheimen in.
> - Werk het bij zodra een verwerking verandert, tegelijk met de teksten in `src/i18n/dictionaries/` (`legal.*`).
> - Bronnen staan bij elke conclusie: AVG = Verordening (EU) 2016/679; UAVG = Uitvoeringswet AVG; Tw = Telecommunicatiewet; HvJ = Hof van Justitie van de EU.
> - **Let op:** artikelnummers en rechtsoverwegingen komen uit de officiële teksten zoals bekend bij het opstellen. Ze zijn in deze werksessie **niet** opnieuw nagelezen op eur-lex.europa.eu of curia.europa.eu, want die sites waren vanuit de ontwikkelomgeving niet bereikbaar. Een jurist controleert ze.
> - Labels: **wettelijk** (AVG of andere wet), **Google Play** (beleid van Google), **aanbevolen** (voorzorg, geen plicht).

Bijbehorende documenten:

- `docs/DATALEK-PROTOCOL.md`: datalekprotocol (art. 33 en 34 AVG);
- `docs/DPIA-TOETS.md`: toets of een DPIA nodig is (art. 35 AVG);
- `docs/TESTAFSPRAAK.md`: schriftelijke testafspraak en bericht aan APK-testers;
- `docs/LICENTIES.md`: licenties van software, lettertypen, illustraties en vragen;
- `docs/GOOGLE-PLAY.md`: Google Play (doelgroep, Families, Data Safety, rechten, handelaarsstatus).
- `docs/APP-STORE.md`: App Store en TestFlight (privacylabel, leeftijdsclassificatie, exportregels, handelaarsstatus). Verwerkingen bij Apple staan in de privacyverklaring 1.4 onder "App Store en TestFlight", naar het model van Google Play (e-mailadres van TestFlight-testers: art. 6 lid 1 sub b; gegevens die Apple ons toont: gerechtvaardigd belang).

## 1. Verwerkingsregister (art. 30 AVG, beknopt)

Verantwoordelijke voor V2 tot en met V8: Yvo van der Tol (SameDay). Contact: sameday.familyapp@gmail.com. Voor V1: zie §3.

| # | Verwerking | Betrokkenen | Gegevens | Doel | Grondslag | Ontvangers | Doorgifte buiten de EER | Bewaartermijn |
|---|---|---|---|---|---|---|---|---|
| V1 | Lokale opslag in de app | Gezinsleden, ook kinderen | Namen of bijnamen, leeftijdscategorie (kind, tiener, volwassene), bij kinderen een geschatte leeftijd in jaren, verjaardag (dag en maand), antwoorden, hoogtepunten, gekozen feestdagen en tradities, instellingen, geaccepteerde versie van de voorwaarden | De functies van de app leveren | **Geen genoemd**: rol van SameDay staat niet vast (§3) **[jurist]** | Geen. Alleen wat het gezin zelf deelt | Geen | Tot het gezin de gegevens of de app verwijdert |
| V2 | Ondersteuningsmails | Afzenders, ook kinderen | E-mailadres, naam, inhoud, bijlagen | Vragen en AVG-verzoeken beantwoorden | Gerechtvaardigd belang, art. 6 lid 1 sub f (2.2). Voor AVG-verzoeken: wettelijke plicht, art. 6 lid 1 sub c jo. art. 12 | Google (Gmail, zelfstandige partij) | Mogelijk, onder meer naar de VS (§4.1) | 6 maanden na afhandeling. AVG-verzoeken: zie 5.4 |
| V3 | Technische testfeedback | Testers | E-mailadres, naam, inhoud, schermafbeeldingen | Fouten vinden en de app verbeteren | Gerechtvaardigd belang (2.3) | Google (Gmail, Play Console) | Mogelijk (§4.1) | 6 maanden na afhandeling. Echt geanonimiseerde feedback mag langer blijven |
| V4 | Toegang tot de gesloten test | Volwassen testers | E-mailadres van het Google-account | De test uitvoeren | Uitvoering van de testafspraak, art. 6 lid 1 sub b (2.4, `docs/TESTAFSPRAAK.md`) | Google (Play Console, eventueel Google Groepen) | Mogelijk (§4.2) | Tot 30 dagen na afloop van de test |
| V5 | Gegevens in de Play Console | Testers en gebruikers | Installatiestatistieken, Android-crashgegevens (als de gebruiker die deelt), feedback via Play | Test volgen, fouten herstellen | Gerechtvaardigd belang (2.5) | Google | Volgens Google | Volgens Google |
| V6 | Update-controle bij Expo, **alleen oude testversies** (verspreid vóór 12-12-2026) | Gebruikers van die versies | Platform, appversie, update-ID's, EAS-Client-ID, IP-adres, foutmelding van hoogstens 1024 tekens na een vastloper | Testversies bijwerken | Gerechtvaardigd belang (2.6) | Expo (650 Industries, Inc.), verwerker volgens Expo (§4.3) | VS (DPF volgens Expo, §4.3) | Volgens Expo: "reasonably necessary". **Loopt door** zolang een oude versie op een toestel staat |
| V7 | Ongevraagde gevoelige gegevens van kinderen (bijv. in een schermafbeelding) | Kinderen | Wat er toevallig in staat | Geen: niet gewenst | – (zo snel mogelijk verwijderen) | Google (Gmail) | Mogelijk | Zo snel mogelijk verwijderen |
| V8 | Openbare website (privacyverklaring, voorwaarden) via GitHub Pages | Bezoekers | IP-adres en technische verzoekgegevens (bij GitHub) | Teksten openbaar beschikbaar maken | Gerechtvaardigd belang (2.7) | GitHub, Inc. (rol nog te bepalen, §4.4) | VS (§4.4) | Volgens GitHub. Actief sinds 12-12-2026 |

| V1b | Back-up en herstel (sinds 12-12-2026) | Gezinsleden, ook kinderen | Alles uit V1, plus de originele startdatum van de proefperiode (pas bij een betaalde versie); versleuteld met een herstelcode | Het gezin kan zelf een kopie maken en terugzetten, ook op een ander toestel | Als V1 (§3) **[jurist]** | Geen bij SameDay. Het gezin kiest zelf de opslag (bijv. Google Drive, iCloud, OneDrive) en is daar zelf klant | Hangt af van de opslag die het gezin kiest | Zolang het gezin het bestand bewaart. De herstelcode staat alleen op het toestel |
| V9 | Abonnement via Apple of Google (**nog niet actief**) | Kopers | Aankoopbewijs en abonnementsstatus zoals de winkel die aan de app geeft; lokaal de startdatum van de proef | Toegang tot de betaalde functies geven | Uitvoering van de overeenkomst, art. 6 lid 1 sub b **[jurist]** | Apple of Google (betaling, zelfstandige partij) | Volgens Apple/Google | Volgens de winkel; lokaal tot het wissen van de app. Opnieuw toetsen vóór activering (`docs/ABONNEMENT-EN-WINKELS.md`) |

**Niet in het register, wel getoetst** (geen verwerking door SameDay): toetsenbord-apps, spraakinvoer, automatisch invullen, crashrapporten van Android of de toestelfabrikant, back-ups en apparaatoverdracht door het toestel, en de deelmogelijkheden van het toestel (§9).

## 2. Belangenafwegingen (gerechtvaardigd belang, art. 6 lid 1 sub f AVG)

Per verwerking: (a) belang, (b) noodzaak, (c) afweging met de belangen van betrokkenen, (d) waarborgen. Toetsingskader: HvJ 4 juli 2023, C-252/21 (Meta Platforms), r.o. 106-126; EDPB Guidelines 1/2024 on legitimate interest (versie voor consultatie, 8 oktober 2024).

### 2.1 V1 – Lokale opslag: geen grondslag genoemd

In versie 1.0 stond hier "gerechtvaardigd belang". Dat is in 1.1 **geschrapt**:

- Of SameDay voor V1 verwerkingsverantwoordelijke is, staat niet vast (§3). Een grondslag noemen zou een rol aannemen die niet vaststaat.
- Als SameDay wel verantwoordelijke is en de vrije tekst bijzondere persoonsgegevens bevat (gezondheid, geloof), is gerechtvaardigd belang alleen **onvoldoende**: dan is ook een uitzondering van art. 9 lid 2 AVG nodig (§3.3).
- De privacyverklaring zegt dit nu letterlijk ("Wij noemen daarom nog geen wettelijke grondslag voor deze gegevens").

### 2.2 V2 – Ondersteuningsmails

- **(a) Belang:** berichten beantwoorden die mensen zelf sturen.
- **(b) Noodzaak:** zonder e-mailadres is antwoorden niet mogelijk.
- **(c) Afweging:** de afzender verwacht dit; gebruik alleen hiervoor. Ook kinderen mogen mailen (art. 12 lid 1: informatie in duidelijke taal; zie 2.8).
- **(d) Waarborgen:** 6 maanden; verzoek om geen kindergegevens te sturen; gevoelige kindergegevens meteen verwijderen.
- **Conclusie:** aanvaardbaar.

### 2.3 V3 – Technische testfeedback

- **(a)** Betrouwbare app op basis van meldingen. **(b)** Soms is contact nodig om een fout te begrijpen. **(c)** De tester stuurt de feedback zelf. **(d)** 6 maanden; anonimiseren vóór langer bewaren (5.2); geen schermafbeeldingen met gezinsgegevens bewaren.
- **Conclusie:** aanvaardbaar.

### 2.4 V4 – E-mailadressen van testers

- De tester meldt zich aan en spreekt schriftelijk af mee te testen (`docs/TESTAFSPRAAK.md`). Google Play geeft alleen toegang aan opgegeven Google-accounts. Het e-mailadres is dus noodzakelijk om de afspraak uit te voeren: art. 6 lid 1 sub b.
- **Voorwaarde:** alleen **volwassen** testers sluiten de afspraak. Kinderen zijn geen tester en geen partij.
- **Conclusie:** art. 6 lid 1 sub b. **[jurist]** bevestigt dat een korte schriftelijke afspraak met een particulier hiervoor volstaat.

### 2.5 V5 – Gegevens in de Play Console

- Technische gegevens die Google standaard toont; crashgegevens alleen als de gebruiker dat toestaat; niet exporteren of buiten de Play Console bewaren.
- **Conclusie:** aanvaardbaar.

### 2.6 V6 – Expo-updates bij oude testversies (loopt door)

- **Correctie ten opzichte van 1.0:** 1.0 sprak van een "afgesloten verwerking". Dat klopt niet: elke oude installatie vraagt bij **elke start** bij Expo naar updates, en blijft dat doen tot ze is bijgewerkt of verwijderd. De verwerking stopt dus pas als het laatste oude toestel is bijgewerkt.
- **(a)** Testversies bijwerken. **(b)** In de nieuwe builds uitgezet (`SAMEDAY_UPDATES=off`; in de APK gecontroleerd: `expo.modules.updates.ENABLED=false`). **(c)** Alleen technische gegevens plus een klein restrisico in foutmeldingen (§6). Weinig toestellen: preview (eigenaar en één tester) en de eerste bèta-APK.
- **(d) Waarborgen:**
  - testers vragen de nieuwe APK te installeren (bericht in `docs/TESTAFSPRAAK.md` §3);
  - per toestel bijhouden of het is bijgewerkt (TESTPLAN);
  - geen nieuwe updates publiceren op de kanalen van die oude versies;
  - Expo-account beveiligen met tweestapsverificatie: een overgenomen account zou een update naar die oude installaties kunnen sturen (`docs/DATALEK-PROTOCOL.md`, scenario D).
- **Conclusie:** aanvaardbaar, mits de oude installaties zo snel mogelijk worden bijgewerkt.

### 2.7 V8 – Openbare website

- **(a)** Teksten openbaar beschikbaar maken. Een openbare privacyverklaring is ook een eis van Google Play (**Google Play**), en art. 12 en 13 AVG vragen dat informatie gemakkelijk toegankelijk is (**wettelijk**).
- **(b)** Een statische site zonder cookies, statistieken of ingesloten inhoud. Lettertypen worden zelf gehost (`site/fonts/`), dus er gaat geen verzoek naar Google Fonts.
- **(c)** Alleen de technische gegevens die elke webserver verwerkt. **(d)** Geen eigen statistieken.
- **Conclusie:** aanvaardbaar. Rol van GitHub en doorgifte: §4.4.

### 2.8 Kinderen als betrokkenen

- Kinderen verdienen specifieke bescherming (overweging 38 AVG). Informatie aan kinderen moet in duidelijke en eenvoudige taal (art. 12 lid 1 en overweging 58). Daarom bestaat de kindersectie "Voor kinderen, in het kort".
- **Nieuw in 1.1:** kinderen mogen zelf contact opnemen en zelf hun rechten uitoefenen. De AVG kent rechten toe aan de betrokkene, ongeacht leeftijd; een ouder kan ook namens het kind optreden (wettelijke vertegenwoordiging, art. 1:245 BW). Art. 8 AVG en art. 5 UAVG (toestemming onder 16 jaar) gelden niet, omdat SameDay geen toestemming als grondslag gebruikt.
- **Werkwijze bij een verzoek van een kind:** beantwoorden in eenvoudige taal; geen identiteitsbewijs vragen; bij twijfel om bevestiging vragen vanaf hetzelfde adres. Gegevens op het toestel kan SameDay niet inzien of wissen; verwijs dan vriendelijk naar de ouder en naar de wisfuncties in de app.

### 2.9 Gasten aan tafel (nieuw, 14-12-2026, open punt)

- Een gezin kan voor één avond een gast toevoegen, bijvoorbeeld iemand die op bezoek is. De app bewaart dan de naam die het gezin invult en het antwoord van de gast, bij die ene avond. De gast krijgt geen leeftijd of categorie.
- Dit blijft lokaal, net als de andere gezinsgegevens (V1). Het gaat niet naar de cloud: ook als die later aan gaat, worden antwoorden van gasten niet opgeslagen.
- **Open punt:** de gast is geen gezinslid. De privacyverklaring noemt nu "namen" en "antwoorden" van het gezin. Laat bij de juridische controle beoordelen of de gast apart genoemd moet worden. Denk ook aan een korte tip in de app om toestemming te vragen voordat je het antwoord van een gast bewaart.

## 3. Rol van SameDay bij uitsluitend lokale verwerking (V1)

### 3.1 Feiten (technisch gecontroleerd, zie `docs/TESTPLAN.md`)

- SameDay bepaalt wat de app vraagt, hoe die opslaat (versleuteld, XChaCha20-Poly1305, sleutel in de beveiligde opslag) en hoe gegevens te wissen zijn.
- SameDay ontvangt niets: in de bèta-build is geen verbinding met een server van SameDay (cloud uit, updates uit; statisch gecontroleerd in de APK, op een echt toestel nog te meten).
- Het gezin kiest zelf wat het invult en wanneer.

### 3.2 Juridisch kader

- **Definitie (art. 4 sub 7 AVG):** verwerkingsverantwoordelijke is wie alleen of samen met anderen het **doel en de middelen** van de verwerking bepaalt.
- **Toegang is geen vereiste:** gezamenlijke verantwoordelijkheid vereist niet dat iedere verantwoordelijke toegang heeft tot de gegevens (HvJ 5 juni 2018, C-210/16, Wirtschaftsakademie, r.o. 38; HvJ 10 juli 2018, C-25/17, Jehovan todistajat, r.o. 69). Verantwoordelijkheid geldt alleen voor de verwerkingsfasen waarvoor iemand doel en middelen mede bepaalt (HvJ 29 juli 2019, C-40/17, Fashion ID, r.o. 74 en 85).
- **Wel is een verwerking nodig:** in die zaken werden de gegevens wél door iemand verwerkt (Facebook, de geloofsgemeenschap). Hier verlaten de gegevens het toestel van het gezin niet. Of de app-ontwikkelaar dan zelf doel en middelen van *die* verwerking bepaalt, of alleen een hulpmiddel levert, is niet beslist door het Hof.
- **Leveranciers van producten:** volgens overweging 78 AVG worden producenten van toepassingen "aangemoedigd" om gegevensbescherming mee te nemen. Dat veronderstelt dat zij niet automatisch verantwoordelijke zijn.
- **Huishoudelijke exceptie (art. 2 lid 2 sub c en overweging 18 AVG):** de AVG geldt niet voor verwerking door een natuurlijk persoon bij een zuiver persoonlijke of huishoudelijke activiteit. Een gezin dat thuis gesprekken bijhoudt, valt daar waarschijnlijk onder. De uitzondering wordt **eng** uitgelegd (HvJ 11 december 2014, C-212/13, Ryneš, r.o. 29-30; HvJ 6 november 2003, C-101/01, Lindqvist, r.o. 47).
- **Maar:** overweging 18 zegt ook dat de AVG **wel** geldt voor verantwoordelijken die de middelen leveren voor zulke huishoudelijke verwerking. Dat kan op SameDay slaan.
- **EDPB:** Richtsnoeren 07/2020 over verwerkingsverantwoordelijke en verwerker (versie 2.0, 7 juli 2021) bevestigen dat toegang geen vereiste is, en dat wie "essentiële middelen" bepaalt verantwoordelijke kan zijn. Artikel 29-werkgroep, Advies 02/2013 over apps op slimme apparaten (WP 202): app-ontwikkelaars zijn verantwoordelijke **voor zover zij persoonsgegevens verwerken**.

### 3.3 Artikel 9 AVG (bijzondere persoonsgegevens)

- **Risico:** vrije tekst kan gezondheid of geloof onthullen (bijv. "oma ligt in het ziekenhuis"), en het aanzetten van een religieuze feestdag kan iets zeggen over geloof. Gegevens die indirect een bijzonder kenmerk onthullen, vallen ook onder art. 9 (HvJ 1 augustus 2022, C-184/20, OT, r.o. 117-128; HvJ 4 juli 2023, C-252/21, Meta Platforms, r.o. 68-73).
- **Gevolg als SameDay verantwoordelijke is:** naast een grondslag van art. 6 is een uitzondering van **art. 9 lid 2** nodig. Gerechtvaardigd belang (art. 6 lid 1 sub f) is daar geen uitzondering voor. De enige denkbare uitzondering is **uitdrukkelijke toestemming** (art. 9 lid 2 sub a), met de complicatie van kinderen en vrije tekst. Art. 9 lid 2 sub e ("kennelijk openbaar gemaakt") is niet van toepassing.
- **Gevolg als de huishoudelijke exceptie geldt en SameDay geen verantwoordelijke is:** de AVG geldt niet voor V1 en art. 9 dus ook niet.
- **Wat SameDay nu doet (aanbevolen, geen erkenning van een rol):** geen vragen over art. 9-onderwerpen (§7); geloofsfeestdagen standaard uit; alles lokaal en versleuteld; wissen en exporteren in de app; uitleg in de privacyverklaring.

### 3.4 Conclusie voor versie 1.1

- **Er is geen grondslag verzonnen.** De privacyverklaring zegt dat de rol niet vaststaat en dat er daarom nog geen grondslag wordt genoemd. **[jurist]**
- Een eventuele rol bij V1 blijft beperkt tot het ontwerp van de app (art. 25 en 32 AVG). SameDay heeft geen toegang en kan rechten voor V1 niet zelf uitvoeren; de app geeft het gezin inzage, correctie, wissen en export.
- **Blokkade voor de openbare lancering:** een jurist moet de rol voor V1 beoordelen. Blijkt SameDay verantwoordelijke, dan is een art. 9-oplossing nodig (uitdrukkelijke toestemming, of het ontwerp zo aanpassen dat het risico verdwijnt) en waarschijnlijk een DPIA (`docs/DPIA-TOETS.md`).
- **Gesloten bèta:** verantwoord met volwassen testers die de testafspraak kennen, met het advies om tijdens de test bijnamen te gebruiken en niets op te schrijven wat ze niet kwijt willen. **[eigenaar]** beslist of de bèta doorgaat vóór het juridische oordeel.

### 3.5 Lokale opslag en de Telecommunicatiewet

- Gegevens opslaan op het toestel van de gebruiker valt onder art. 11.7a Tw (art. 5 lid 3 e-Privacyrichtlijn 2002/58/EG). Toestemming is niet nodig als de opslag **strikt noodzakelijk** is voor de dienst waar de gebruiker om vraagt (art. 11.7a lid 3 sub b Tw).
- De app bewaart alleen wat nodig is voor de functies die het gezin zelf gebruikt, plus de geaccepteerde versie van de voorwaarden. Geen analytische of tracking-gegevens. **Conclusie:** strikt noodzakelijk. **[jurist]** ter bevestiging.

## 4. Externe diensten, apart beoordeeld

Verificatie van de Data Privacy Framework-lijst: de officiële lijst (dataprivacyframework.gov) was vanuit de ontwikkelomgeving **niet bereikbaar**. Wat hieronder "volgens de aanbieder" heet, is **niet zelf geverifieerd**. Controleer vóór de openbare lancering op dataprivacyframework.gov/list of de genoemde organisatie actief gecertificeerd is, en voor welke gegevens (HR / non-HR). **[eigenaar]**

Adequaatheidsbesluit: Uitvoeringsbesluit (EU) 2023/1795 van de Commissie van 10 juli 2023 (EU-VS DPF). Zonder actieve certificering is een andere waarborg nodig (art. 46 AVG, bijv. standaardcontractbepalingen, Uitvoeringsbesluit (EU) 2021/914).

### 4.1 Gmail (V2, V3, V7)

| Punt | Bevinding | Status |
|---|---|---|
| Rol van Google | Consumenten-Gmail kent geen verwerkersovereenkomst. De Cloud Data Processing Addendum geldt voor Google Workspace en Google Cloud, niet voor gratis Gmail. Google is dus **zelfstandige verantwoordelijke**; SameDay verstrekt gegevens aan een derde | Conclusie (afgeleid uit de reikwijdte van de DPA), **[jurist]** |
| Grondslag voor de verstrekking | Gerechtvaardigd belang: e-mail is het gangbare kanaal en de afzender kiest zelf voor dit adres | **[jurist]** |
| Doorgifte | Google LLC beroept zich op DPF en standaardcontractbepalingen | **Niet geverifieerd** (DPF-lijst en policies.google.com onbereikbaar) |
| Bewaren en verwijderen | Zelf verwijderen; prullenbak tot 30 dagen; kopieën in back-ups kort | Werkwijze 5.1 |
| Alternatief met verwerkersovereenkomst | Google Workspace of een Europese aanbieder | **Betaald: alleen met toestemming van de eigenaar** |

### 4.2 Google Play (V4, V5)

- Google is voor de Play Store zelfstandige verantwoordelijke tegenover de gebruiker (eigen Google-account en voorwaarden).
- Voor de Play Console-gegevens die SameDay ziet, is SameDay ontvanger. Google bepaalt de bewaartermijnen.
- De Play Console Developer Distribution Agreement en de bijbehorende gegevensbeschermingsvoorwaarden zijn **niet geraadpleegd** (site onbereikbaar). Controleer bij het aanmaken van het ontwikkelaarsaccount welke rol Google voor testergegevens aanneemt. **[eigenaar]**

### 4.3 Expo (V6 en het bouwen van de app)

Geverifieerd op expo.dev/privacy en expo.dev/terms (geraadpleegd 12-12-2026):

- **Rol:** volgens de Terms of Service (§3.2) verwerkt Expo "User Data" van app-gebruikers als **verwerker** van de ontwikkelaar, met standaardcontractbepalingen module 2 (verantwoordelijke naar verwerker). Of de update-aanvragen van V6 daaronder vallen: **[jurist]**.
- **DPF:** Expo verklaart deelname aan EU-VS DPF, UK-uitbreiding en Swiss-VS DPF. **Niet zelf geverifieerd in de DPF-lijst.**
- **Bewaren:** "only for so long as reasonably necessary"; geen vaste termijn.
- **Verwijderen:** via het contactformulier van Expo of het verwijderen van het account.
- **Gegevens bij updates:** besturingssysteem, appversie, update-gegevens, een "randomized token" (EAS-Client-ID), IP-adres, en bij een vastloper `Expo-Fatal-Error` (§6).
- **Bouwen (EAS Build):** broncode en de geheimen voor het ondertekenen staan bij Expo. Geen gezinsgegevens.

### 4.4 GitHub Pages (V8)

- **Nog niet actief**: Pages is niet ingeschakeld en publiceert alleen vanaf `main`.
- **Rol en logging:** GitHub verwerkt bij elk bezoek IP-adressen en verzoekgegevens, onder meer voor beveiliging. Of GitHub voor Pages-bezoekers zelfstandige verantwoordelijke of verwerker is, en hoe lang de logs blijven: **niet geverifieerd** (docs.github.com onbereikbaar). De privacyverklaring zegt dit eerlijk ("nog te bevestigen").
- **DPF:** GitHub, Inc. (dochter van Microsoft) beroept zich op het DPF: **niet zelf geverifieerd**.
- **Alternatief:** een Europese statische host. Mogelijk betaald: alleen met toestemming van de eigenaar.

## 5. Bewaarbeleid en naleving

### 5.1 Termijnen

| Gegevens | Termijn | Hoe nageleefd |
|---|---|---|
| Ondersteuningsmails | 6 maanden na afhandeling | Label `afgehandeld/JJJJ-MM` in Gmail. Op de eerste werkdag van elke maand het label van 7 maanden terug verwijderen en de prullenbak legen |
| Testfeedback | 6 maanden na afhandeling | Label `feedback/JJJJ-MM`. Wat langer nodig is, eerst anonimiseren (5.2) |
| E-mailadressen van testers | Tot 30 dagen na afloop van de test | Einddatum in de agenda. Binnen 30 dagen de testerslijst in de Play Console en een eventuele Google Groep leegmaken en de aanmeldmails verwijderen |
| Gevoelige kindergegevens (ongevraagd) | Zo snel mogelijk | Direct na lezen verwijderen, prullenbak legen, antwoorden zonder citaat |
| Echt geanonimiseerde feedback | Langer toegestaan | Alleen als niets meer naar een persoon te herleiden is (5.2) |
| AVG-verzoeken en antwoorden | 1 jaar na afhandeling (voorstel) | Label `avg/JJJJ-MM`; zie 5.4 |
| Datalekregister | Zolang nodig voor verantwoording | Zonder onnodige persoonsgegevens (`docs/DATALEK-PROTOCOL.md`) |

### 5.2 Wanneer is feedback geanonimiseerd?

Verwijderd zijn: naam, e-mailadres, datum en tijd, herleidbaar toesteltype, schermafbeeldingen, citaten met namen of antwoorden. Ook mag de melding in combinatie met andere informatie niet meer naar één gezin wijzen (overweging 26 AVG). Voorbeeld van wat overblijft: "Knop X valt op een smal scherm buiten beeld."

### 5.3 Haalbaarheid

- Laag volume; handmatige naleving met een maandelijkse herinnering is haalbaar.
- Gmail: prullenbak tot 30 dagen; kopieën in back-ups. Staat in de privacyverklaring.
- Play Console en Expo: termijnen bepaald door de aanbieder; SameDay exporteert niets.

### 5.4 Uitzonderingen

- **Wettelijke plicht:** nu geen bekend.
- **Geschil of klacht:** zolang nodig.
- **AVG-verzoek:** verzoek en antwoord bewaren om te kunnen aantonen dat het is afgehandeld (art. 5 lid 2, verantwoordingsplicht). Voorstel 1 jaar. **[jurist]**
- **Datalek:** documentatie volgens art. 33 lid 5.

## 6. Kunnen foutmeldingen van oudere versies persoonsgegevens bevatten?

- **Mechanisme:** expo-updates stuurt `Expo-Fatal-Error` mee als de vorige start vastliep: hoogstens 1024 tekens van foutbericht en stack.
- **Inhoud:** normaal foutsoort, bericht en bestands- en regelnummers. De app zet zelf geen gebruikersgegevens in foutberichten; opslagfouten zijn generiek.
- **Restrisico:** een bibliotheekfout kan een stukje invoer citeren. Onwaarschijnlijk, niet uit te sluiten. De privacyverklaring zegt precies dat.
- **Nieuwe builds:** `console.warn` vervangen door `devWarn`, dat alleen in ontwikkelversies logt. In de releasebuild komen geen app-waarschuwingen in het Android-logboek. Op een echt toestel te controleren met `adb logcat` (TESTPLAN).

## 7. Vragenbibliotheek en bijzondere persoonsgegevens

- **Controle (12-12-2026):** alle 101 vragen, de vervolgvragen en de varianten voor jonge kinderen (Nederlandse tekst) doorzocht op de onderwerpen van art. 9 AVG.
- **Uitkomst:** geen vraag vraagt naar een bijzonder persoonsgegeven. Emotionele vragen gaan over gevoelens, niet over gezondheid. Feestdagvragen verschijnen alleen als het gezin die traditie zelf aanzet; religieuze tradities staan standaard uit en worden nooit uit het land afgeleid.
- **Vrije tekst:** kan alles bevatten; zie §3.3.
- **Open:** dezelfde controle op de 7 vertalingen (niet gedaan; vertalingen zijn niet onafhankelijk gecontroleerd).

## 8. Aanvaarding van de voorwaarden

- **Nieuw in 1.1 (getest):** het welkomstscherm toont de tekst met links naar beide documenten en de knop **"Ik ga akkoord en ga verder"**. Pas daarna verschijnen "Stel je gezin samen" en "Bekijk het voorbeeldgezin".
- **Vastleggen:** de app bewaart lokaal alleen `{version, date}` onder `sameday:terms:v1` (`src/services/terms.ts`), los van de gezinsgegevens. "Alle gegevens verwijderen" wist dit ook.
- **Bij een nieuwe versie:** een kaart op het scherm Vandaag met "Lezen" en "Ik ga akkoord". De kaart blijft tot er akkoord is gegeven. Bestaande testers zien de kaart één keer, want hun akkoord met 1.0 is nooit met een knop vastgelegd.
- **Geen AVG-toestemming:** de knop is akkoord met de gebruiksvoorwaarden (art. 6:217 BW, aanbod en aanvaarding). De privacyverklaring is informatie (art. 13 AVG); de tekst en de voorwaarden zeggen dat ook.
- **Het akkoord bewijzen:** SameDay ontvangt het akkoord niet en kan het dus niet aantonen. Voor een gratis app zonder account is dat aanvaardbaar. **[jurist]**

## 9. Toestel, besturingssysteem en diensten van anderen

| Onderwerp | Wat de app doet | Wat buiten SameDay valt | Status |
|---|---|---|---|
| Toetsenbord-apps en spraakinvoer | Niets te beïnvloeden; de tekst gaat via het toetsenbord van de gebruiker | De maker van het toetsenbord kan invoer verwerken (bijv. voorspellingen, cloud-spraak) | In privacyverklaring genoemd |
| Automatisch invullen (Autofill) | `importantForAutofill="no"` op alle tekstvelden: Android biedt geen invullen aan en slaat de invoer niet op voor Autofill | Een Autofill-dienst die dat negeert | Code gecontroleerd; op toestel te testen |
| Crashrapporten van Android of de fabrikant | Geen eigen crashrapportage. Geen app-gegevens in logs in de releasebuild (6) | Android en de fabrikant, volgens hun instellingen en voorwaarden | In privacyverklaring genoemd |
| Back-up (Google) | `allowBackup=false`; regels sluiten de database en de sleutel uit | – | Gecontroleerd in de APK |
| Apparaatoverdracht (Android 12+) | De regels voor overdracht nemen alleen SharedPreferences mee (zonder de sleutel), niet de database | Technische instellingen zoals een ingeplande herinnering kunnen meegaan; geen namen of antwoorden | Statisch gecontroleerd; op toestel te testen |
| Delen | Alleen via het deelmenu, alleen de vraag of een export die de gebruiker zelf kiest. De deelafbeelding wordt na het delen uit de cache verwijderd; "Alle gegevens verwijderen" ruimt achtergebleven deel- en exportbestanden op | De gekozen app of dienst | Getest (web); op toestel te testen |
| Firebase (via expo-notifications) | De bibliotheken zitten in de app, maar er is geen Firebase-configuratie (geen `google_app_id`), dus Firebase start niet. Push-recht (`c2dm.RECEIVE`) is geblokkeerd | – | Statisch gecontroleerd; netwerk op toestel te meten |

## 10. Informatie die versie 1.1 toevoegt (art. 12 en 13 AVG)

| Plicht | Waar in de tekst |
|---|---|
| Of verstrekking verplicht is en wat de gevolgen zijn als niet wordt verstrekt (art. 13 lid 2 sub e) | "Verplicht of vrijwillig" |
| Geautomatiseerde besluitvorming (art. 13 lid 2 sub f, art. 22) | "Verplicht of vrijwillig", laatste zin |
| Termijn, kosteloosheid, identiteit bij verzoeken (art. 12 lid 3, 5, 6) | "Jullie rechten" |
| Informatie voor kinderen in eenvoudige taal (art. 12 lid 1) | "Voor kinderen, in het kort", nu met contactadres |
| Ontvangers en doorgifte per dienst (art. 13 lid 1 sub e en f) | Gmail, Google Play, App Store en TestFlight (vanaf 1.4), Expo, "Deze website" |
