# Datalekprotocol (intern)

> Stand: 12 december 2026, hoort bij privacyverklaring versie 1.1. **Concept**, niet juridisch getoetst.
> Bronnen: art. 4 sub 12, 33 en 34 AVG; EDPB Richtsnoeren 9/2022 over de melding van inbreuken in verband met persoonsgegevens (versie 2.0, 28 maart 2023); EDPB Richtsnoeren 01/2021 met voorbeelden van datalekken.

## 1. Wat is een datalek?

Een inbreuk op de beveiliging die per ongeluk of onrechtmatig leidt tot vernietiging, verlies, wijziging, ongeoorloofde verstrekking van of toegang tot persoonsgegevens (art. 4 sub 12 AVG). Dus ook: een e-mail naar de verkeerde persoon, een kwijtgeraakt wachtwoord, of een bug die gegevens zichtbaar maakt.

**Wat SameDay zelf heeft** (alleen daarvoor geldt de meldplicht van SameDay): e-mails en bijlagen in Gmail, e-mailadressen van testers in de Play Console of een Google Groep, gegevens in de Play Console, en de accounts waarmee de app wordt gebouwd en verspreid (Expo, Google Play, GitHub).

**Wat SameDay niet heeft:** de gezinsgegevens op de toestellen. Een verloren telefoon van een gezin is geen datalek bij SameDay. Wel kan een **fout in de app** die gezinsgegevens blootstelt een datalek zijn, als SameDay voor die gegevens verantwoordelijke blijkt (`docs/PRIVACY-VERWERKINGEN.md` §3). Behandel zo'n fout daarom voorzichtigheidshalve volgens dit protocol.

## 2. Stappen

| Stap | Wat | Wanneer |
|---|---|---|
| 1. Vaststellen | Noteer datum en tijd van ontdekking. Vanaf het moment dat SameDay redelijke zekerheid heeft dat er een lek is, loopt de termijn van 72 uur | Direct |
| 2. Indammen | Wachtwoord wijzigen, sessies afmelden, tweestapsverificatie controleren, toegang intrekken, foute build terugtrekken, testers waarschuwen om de app niet te openen | Direct |
| 3. Beoordelen | Welke gegevens, hoeveel mensen, kinderen erbij, gevoelige gegevens, kan het worden teruggedraaid, wat zijn de gevolgen? Gebruik het schema hieronder | Binnen 24 uur |
| 4. Melden aan de Autoriteit Persoonsgegevens | **Wettelijk** (art. 33 lid 1): binnen 72 uur, tenzij het lek waarschijnlijk geen risico oplevert. Melden via het meldloket datalekken op autoriteitpersoonsgegevens.nl. Onvolledige informatie mag later worden aangevuld (art. 33 lid 4) | Binnen 72 uur |
| 5. Betrokkenen informeren | **Wettelijk** (art. 34): zonder onredelijke vertraging, als het lek waarschijnlijk een **hoog** risico oplevert. In duidelijke taal: wat er gebeurde, gevolgen, wat SameDay doet, wat zij zelf kunnen doen, contactadres | Zo snel mogelijk |
| 6. Registreren | **Wettelijk** (art. 33 lid 5): **elk** lek vastleggen, ook als niet gemeld: feiten, gevolgen, maatregelen en waarom wel of niet gemeld | Altijd |
| 7. Leren | Oorzaak wegnemen; TESTPLAN, dit protocol en zo nodig de privacyverklaring bijwerken; vermelden in `docs/WIJZIGINGEN.md` zonder persoonsgegevens | Na afloop |

## 3. Risicoschema

| Risico | Kenmerken | Melden bij AP | Betrokkenen informeren |
|---|---|---|---|
| Geen of verwaarloosbaar | Versleutelde gegevens zonder sleutel; al publieke gegevens; direct teruggehaald zonder inzage | Nee (wel registreren) | Nee |
| Risico | E-mailadressen of correspondentie bij een onbevoegde; testerslijst uitgelekt | Ja | Afhankelijk van de inhoud |
| Hoog risico | Gegevens van kinderen, gevoelige inhoud (gezondheid, geloof), antwoorden of hoogtepunten, of veel betrokkenen | Ja | Ja |

## 4. Scenario's voor SameDay

- **A. Gmail-account overgenomen.** Wachtwoord wijzigen, alle sessies afmelden, tweestapsverificatie controleren, doorstuurregels en filters nakijken. Welke mails stonden er (binnen de bewaartermijn)? Kindergegevens of schermafbeeldingen erbij → hoog risico.
- **B. Testerslijst uitgelekt** (Play Console of Google Groep). Toegang intrekken; testers informeren als hun e-mailadres bij onbekenden terechtkwam.
- **C. Google Play-account overgenomen.** Een kwaadwillende kan een eigen versie naar testers sturen. Google-ondersteuning inschakelen, testers waarschuwen om geen update te installeren, de release stoppen.
- **D. Expo-account of -token overgenomen.** Oude testversies (verspreid vóór 12-12-2026) vragen nog bij Expo naar updates. Een kwaadwillende zou een update naar die installaties kunnen sturen. Token intrekken, wachtwoord en tweestapsverificatie, updatekanalen controleren, testers met een oude versie waarschuwen. **Preventie:** oude installaties zo snel mogelijk laten bijwerken.
- **E. GitHub-account overgenomen.** De openbare pagina's of de code kunnen worden aangepast. Er staan geen persoonsgegevens of geheimen in de repository. Toegang herstellen en de laatste wijzigingen controleren.
- **F. Fout in de app** (bijv. een export die onbedoeld blijft staan of gegevens in een log). Build terugtrekken, oplossen, testers vragen bij te werken. Zie §1 over de rol.
- **G. E-mail naar de verkeerde persoon.** Ontvanger vragen te verwijderen; beoordelen wat erin stond.

## 5. Register

Houd een register bij **buiten de openbare repository** (bijv. een privédocument), met per lek: datum ontdekking, datum lek, beschrijving, soorten gegevens en betrokkenen (aantallen, geen namen), gevolgen, maatregelen, gemeld bij AP (ja/nee, datum, meldnummer, reden), betrokkenen geïnformeerd (ja/nee, reden). Bewaren zolang nodig voor de verantwoordingsplicht (art. 5 lid 2).

## 6. Voorbereiding (aanbevolen)

- Tweestapsverificatie op Gmail, Google Play Console, Expo en GitHub. **[eigenaar]**
- Een herstelmethode voor elk account die niet bij een ander account van SameDay hoort.
- Dit protocol één keer doorlopen met scenario A als oefening.
