# Instagram-strategie SameDay

> Werkdocument van de Social Media Manager. Bouwt voort op `docs/MERKSTRATEGIE.md`; bij verschil gaat dat document voor.
> Stand: 9 december 2026 (bijgewerkt voor het goedgekeurde logo). Status: **voorstel, ter goedkeuring door de eigenaar.**

## 1. Doel

- **Een internationaal, Engelstalig Instagram-account** dat elke dag één rustige, mooie post deelt.
- **Waarde vóór de app:** elke post is bruikbaar aan tafel, ook voor wie SameDay (nog) niet heeft. De app is nog niet gepubliceerd; het account bouwt nu alvast een publiek op.
- **Later**, als er een downloadlink is (`src/config/links.ts`), wordt het account ook een instroomkanaal voor de app.

## 2. Positionering op Instagram

**In één zin:** *The quiet corner of Instagram where families find tonight's dinner question.*

| Wij zijn | Wij zijn niet |
|----------|---------------|
| Een vraag om vanavond te stellen | Opvoedadvies of "parenting hacks" |
| Rustig, warm, met veel crème en ruimte | Druk, felle kleuren, trends najagen |
| Voor elk gezin, elke cultuur, elke samenstelling | Het "perfecte gezin" |
| Uitnodigend: "Try it tonight." | Claims: "The best app for happy families." |
| Vragen en algemene teksten | Antwoorden, namen, foto's van kinderen |

**Waarom dit werkt:** vraag-content wordt opgeslagen en gedeeld (de twee sterkste signalen op Instagram), en vraagt geen persoonlijke gegevens of foto's. Dat past precies bij de belofte van SameDay.

## 3. Doelgroep (Engelstalig, internationaal)

1. **Ouders van kinderen van 3–12 jaar** die bewust tijd maken voor het gezin, zonder dat het een opdracht wordt. Kernpubliek.
2. **Grootouders, samengestelde gezinnen, verzorgers.** Expliciet welkom in beeld en tekst ("everyone at the table").
3. **Leerkrachten en kinderopvang** die vragen gebruiken in de kring. Bijvangst; zij delen veel.

Taal: Engels, in de **Britse spelling van de app** (*favourite, humour, neighbours*), zodat vragen letterlijk overeenkomen met `docs/content/questions.json`. Zie open punt 1.

## 4. Contentpijlers

| # | Pijler | Aandeel | Wat | Formaat |
|---|--------|---------|-----|---------|
| 1 | **Tonight's question** | 35% | Eén vraag uit de bibliotheek, groot en rustig | Enkele afbeelding 4:5, Story 9:16 |
| 2 | **Play at the table** | 20% | Dilemma's ("Would you rather"), stellingen, humor | Afbeelding, Reel |
| 3 | **Question sets** | 20% | Carrousel met 4–6 vragen rond een thema (rustige avond, kleine kinderen, reizen) | Carrousel 4:5 |
| 4 | **The SameDay way** | 15% | Hoe het werkt, waarden, "dezelfde vraag, een jaar later" | Carrousel, Reel |
| 5 | **Moments in the year** | 10% | Feestdagen en seizoenen, inclusief, zonder geloof te veronderstellen | Afbeelding, Story |

**Regels per pijler:**
- Pijler 1–3 gebruiken altijd een vraag letterlijk uit `questions.json`. De generator controleert dit.
- Pijler 4 noemt alleen functies die in `docs/APP-FUNCTIONALITEITEN.md` als ✅ staan. Niets uit `docs/ROADMAP.md`. Nooit "download", "available now" of "link in bio" zolang er geen downloadlink is.
- Pijler 5 gebruikt `holidays` uit `questions.json`. Religieuze feestdagen worden benoemd voor wie ze viert ("For everyone celebrating Hanukkah this week"), nooit als iets wat "we allemaal" vieren. Seculiere momenten (nieuwjaar, seizoenen) hebben voorrang.

## 5. Weekritme (dagelijks)

| Dag | Pijler | Voorbeeld |
|-----|--------|-----------|
| Maandag | Tonight's question | Een rustige vraag om de week mee te beginnen |
| Dinsdag | Question set | Carrousel "5 questions for…" |
| Woensdag | Play at the table | Dilemma of stelling |
| Donderdag | The SameDay way | Hoe het werkt / waarde / slogan |
| Vrijdag | Play at the table (Reel) | Rapid-fire dilemma's |
| Zaterdag | Tonight's question | Weekendvraag (dromen, herinneringen) |
| Zondag | Question set of Moments in the year | Terugblik-vraag, feestdag als die er is |

- **Stories:** dagelijks de vraag van de feedpost als 9:16-deelkaart, met een poll- of vraagsticker. Stories met een poll vragen géén antwoorden van kinderen op; alleen "Did you try it?" / "Yes / Saving it".
- **Reels:** 2 per week (vrijdag + één wisselend). Reels zijn het groeikanaal; feedposts zijn het archief dat mensen opslaan.
- **Tijdstip:** de vraag moet er zijn vóór het avondeten. Voor een internationaal publiek: 15:00 UTC (Londen 15:00, Amsterdam 16:00, New York 10:00). Na 4 weken bijstellen op basis van analyse.

## 6. Visuele regels (vertaling van de Brand Kit)

- **Alleen** kleuren en lettertypen uit `brand/tokens.css`; pictogrammen, doodles en logo uit `brand/`. Geen emoji, geen stockfoto's, geen gradients, geen 3D.
- **Ondergrond:** standaard crème (`background`). Hooguit 1 op de 3 posts een `…Soft`-accentvlak, zodat het raster rustig blijft.
- **Vraag** altijd in Fraunces Medium; **overline** in Inter SemiBold hoofdletters, terracotta; **slogan** in Fraunces Italic.
- **Per post één accentkleur**, afgeleid van de categorie (zie `generator/brand.mjs`). Zo krijgt het raster een rustig ritme van zes kleuren.
- **Formaat:** feed 4:5 (1080×1350). Belangrijke inhoud binnen de middelste 3:4 (1080×1440 bijgesneden tot 1012×1350), zodat het profielraster niets afknipt. Stories en Reels 9:16 (1080×1920), met 250 px vrij boven en onder voor de interface.
- **Logo: uitsluitend het officiële, goedgekeurde logo** uit `brand/logo/` (sinds 9 december 2026). Regels: `brand/README.md` → Logo.
  - Kop van posts, Stories en Reels: `sameday-horizontal-on-light` (beeldmerk naast de naam), linksboven.
  - Merkpost en eindschermen: `sameday-full-on-light` (met slogan), minstens 200 px breed.
  - Klein of als de naam al in beeld staat: `sameday-mark-on-light`.
  - Profielfoto: `brand/logo/png/instagram-profile-light.png` (1080×1080). Donkere variant alleen op verzoek.
  - Nooit het woordmerk zelf zetten, niet herkleuren, uitrekken of omranden, geen schaduw. De generator laadt alleen deze bestanden en weigert de rest.

## 7. Toon in captions

- Warm, kort, je-vorm ("you"), hooguit één uitroepteken per caption, geen hoofdletters om te schreeuwen, geen emoji.
- **Opbouw:** haak (1 zin) → de vraag of het idee → een kleine tip voor aan tafel → zachte uitnodiging ("Save it for dinner." / "Try it tonight.").
- **Nooit:** schuldgevoel ("Are you really listening to your kids?"), wedstrijd, schermvrij-preken, beloftes over geluk, privacy- of veiligheidsclaims.
- **Vaste zinnen** (Engelse versies uit de app): *Small conversations. Big memories.* · *Same table. Same question. A little older.* · *A question for the table.*

## 8. Hashtags

- **3–5 per post**, onderaan de caption. Instagram toont sinds eind 2025 maximaal 5 hashtags per post; meer heeft geen zin.
- **Vaste merktag:** `#SameDayQuestion` (eerst controleren of die vrij en onbelast is, zie open punt 2).
- **Roulerende sets** (de generator kiest per pijler):
  - gesprek: `#FamilyDinner` `#DinnerTableTalk` `#ConversationStarters` `#FamilyTime`
  - kinderen: `#QuestionsForKids` `#KidsQuestions` `#Parenting`
  - spel: `#WouldYouRather` `#FamilyGames`
  - herinnering: `#FamilyMemories` `#Childhood`
- Geen hashtags van merken, nieuws of trends die niets met tafelgesprekken te maken hebben.

## 9. Community en moderatie

- **Reageren** binnen 24 uur, in dezelfde warme toon. Elke reactie is een voorstel dat de eigenaar goedkeurt, tot anders besloten.
- **Antwoorden van volgers** in reacties zijn welkom, maar we hergebruiken ze nooit in content (ook niet geanonimiseerd).
- **Geen DM-campagnes, geen giveaways, geen gekochte volgers.**
- **Vragen over privacy of de app**: verwijs naar wat in `docs/APP-FUNCTIONALITEITEN.md` staat, zonder claims. Bij twijfel: "We'll share more when the app is ready."

## 10. Succesmaten

| Maat | Waarom | Doel na 90 dagen (eerste schatting) |
|------|--------|--------------------------------------|
| **Saves per bereik** | Mensen bewaren de vraag voor aan tafel: onze kern | > 3% |
| **Shares per bereik** | Doorsturen naar partner of familie | > 1,5% |
| Reel-kijkduur (gemiddeld % bekeken) | Rustige Reels moeten toch boeien | > 60% |
| Volgers | Pas belangrijk na publicatie van de app | Geen hard doel |

Likes zijn een bijzaak. We sturen niet op volume maar op *bewaren en delen*.

## 11. Fasering

| Fase | Wanneer | Wat |
|------|---------|-----|
| 0 — Fundament | nu | Strategie, 12 posts, 3 Reels, profielpreview, generator (lokaal), automatiseringsvoorstel |
| 1 — Handmatig live | na akkoord eigenaar | Account aanmaken door de eigenaar; eerste 12 posts handmatig plaatsen; 4 weken leren |
| 2 — Halfautomatisch | na fase 1 | Generator maakt wekelijks een batch; eigenaar keurt goed; inplannen via Meta |
| 3 — Automatisch met goedkeuring | na fase 2 | Publicatie via de Instagram Graph API, alleen na expliciete goedkeuring per batch; wekelijkse analyse |
| 4 — App live | bij publicatie app | Downloadlink, launch-campagne, link in bio |

## 12. Open punten voor de eigenaar

1. **Spelling:** Britse spelling (zoals de app) of Amerikaanse? Een overstap vraagt een aanpassing van de Engelse vragen in de app (app-sessie).
2. **Accountnaam:** voorstel `@samedayquestion` of `@sameday.table`. Niet gecontroleerd op beschikbaarheid of merkrechten (geen contact met externe diensten zonder toestemming).
3. **Bio-tekst:** zie `preview/profile.html`. Zonder link, tot de app gepubliceerd is.
4. **Moderatie:** mag de Social Media Manager reacties voorbereiden, of doet de eigenaar dit zelf?
5. **Automatische publicatie:** zie `strategie/AUTOMATISERING.md` voor de keuzes over accounts, geheimen en goedkeuring.
