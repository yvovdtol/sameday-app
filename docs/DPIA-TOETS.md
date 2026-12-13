# Is een DPIA nodig? (intern)

> Stand: 12 december 2026, hoort bij privacyverklaring versie 1.1. **Concept**, niet juridisch getoetst.
> Bronnen: art. 35 AVG; overweging 75, 84, 89-91 AVG; Artikel 29-werkgroep, Richtsnoeren voor gegevensbeschermingseffectbeoordelingen (WP 248 rev.01, 4 oktober 2017, door de EDPB overgenomen op 25 mei 2018); Besluit inzake lijst van verwerkingen van persoonsgegevens waarvoor een gegevensbeschermingseffectbeoordeling (DPIA) verplicht is, Autoriteit Persoonsgegevens, Stcrt. 2019, 64418.

## 1. Toetsingskader

- Een DPIA is verplicht als een verwerking **waarschijnlijk een hoog risico** inhoudt voor de rechten en vrijheden van personen (art. 35 lid 1). Altijd bij de gevallen van art. 35 lid 3 en bij de lijst van de AP (art. 35 lid 4).
- WP 248 noemt negen criteria. Voldoet een verwerking aan **twee of meer**, dan is een DPIA in de meeste gevallen nodig.
- De plicht rust op de **verwerkingsverantwoordelijke**.

## 2. Beoordeling per verwerking

| Criterium (WP 248) | V1 lokale opslag | V2/V3 e-mail | V4 testers | V5 Play Console | V6 Expo-updates | V8 website |
|---|---|---|---|---|---|---|
| 1. Evaluatie of scoring | Nee (vraagkeuze op leeftijd gebeurt lokaal, zonder profiel bij SameDay) | Nee | Nee | Nee | Nee | Nee |
| 2. Geautomatiseerde besluiten met rechtsgevolg | Nee | Nee | Nee | Nee | Nee | Nee |
| 3. Stelselmatige monitoring | Nee | Nee | Nee | Nee | Nee | Nee |
| 4. Gevoelige of zeer persoonlijke gegevens | **Mogelijk**: vrije tekst over het gezinsleven; keuze voor geloofsfeestdagen | Mogelijk, als iemand dat ongevraagd stuurt | Nee | Nee | Nee (restrisico foutmelding) | Nee |
| 5. Grote schaal | Nee (gesloten bèta) | Nee | Nee | Nee | Nee | Nee |
| 6. Gekoppelde datasets | Nee | Nee | Nee | Nee | Nee | Nee |
| 7. Kwetsbare betrokkenen (kinderen) | **Ja** | Soms | Nee (alleen volwassenen) | Nee | Nee | Nee |
| 8. Innovatieve technologie | Nee | Nee | Nee | Nee | Nee | Nee |
| 9. Belemmert rechten of diensten | Nee | Nee | Nee | Nee | Nee | Nee |
| **Aantal criteria** | **2 (mogelijk)** | 0-1 | 0 | 0 | 0 | 0 |

**Lijst van de AP (Stcrt. 2019, 64418):** de categorieën op die lijst gaan over onder meer grootschalige verwerking, stelselmatige monitoring, profilering, heimelijk onderzoek en het koppelen van gegevens. Voor zover bekend valt geen enkele verwerking van SameDay daaronder, want er is geen grootschalige verwerking, monitoring of profilering. De lijst is in deze werksessie niet opnieuw nagelezen. **[jurist]** controleert dit.

**Bijgewerkt 12-12-2026 (projectbesluiten, back-up, leeftijden):**
- **Kleiner geworden:** de cloudkoppeling is bevroren (geen centrale database met gezinsgegevens); volwassenen en tieners hebben geen leeftijd of geboortedatum meer in de app (alleen kinderen een leeftijd in jaren); gegevens op het toestel zijn versleuteld.
- **Back-up (V1b):** het gezin maakt zelf een versleuteld bestand en kiest zelf waar het staat. SameDay ontvangt het bestand en de herstelcode niet. Dit voegt geen criterium toe: geen monitoring, geen koppeling, geen nieuwe ontvanger bij SameDay. Wel een restrisico: wie bestand én code heeft, kan alles lezen. Daarom toont de app een waarschuwing om de code apart te bewaren.
- **Abonnement (later, V9):** loopt via Apple of Google. Geen account en geen eigen server. Opnieuw toetsen voordat het aangaat.
- De conclusie hieronder verandert daardoor niet: de rol voor V1 blijft de kernvraag.

## 3. Conclusie

- **V2 tot en met V8 (SameDay is verantwoordelijke):** geen DPIA verplicht. Hooguit één criterium, geen grootschalige verwerking, niet op de lijst van de AP.
- **V1 (lokale opslag):** voldoet mogelijk aan twee criteria (gevoelige gegevens en kinderen). Een DPIA zou dan **in de meeste gevallen nodig** zijn, **mits SameDay verwerkingsverantwoordelijke is** (`docs/PRIVACY-VERWERKINGEN.md` §3). Dat staat niet vast.
- **Advies (aanbevolen):**
  - **Gesloten bèta:** geen DPIA vereist zolang de rol voor V1 niet is vastgesteld en de test klein blijft met volwassen testers.
  - **Openbare lancering:** laat eerst de rol voor V1 beoordelen. Is SameDay verantwoordelijke, voer dan een DPIA uit vóór de lancering. Ook als dat niet zo is, is een vrijwillige DPIA verstandig: de app gaat over gezinnen met kinderen.
  - **Cloudopslag of abonnement** (toekomst): dan verwerkt SameDay wél gezinsgegevens. Een DPIA is dan vrijwel zeker nodig vóór de start.
- Herhaal deze toets bij elke nieuwe verwerking of functie.
