# Instagram-strategie SameDay

> Werkdocument van de Social Media Manager. Bouwt voort op `docs/MERKSTRATEGIE.md`; bij verschil gaat dat document voor.
> Stand: 9 december 2026. Status: **vastgesteld door de eigenaar** (besluiten in §12); mix en tijden worden bijgestuurd op de weekrapporten.
> Account: **@sameday_app** (https://www.instagram.com/sameday_app/). Slogan: *Same table. Same question. A little older.*

## 1. Doel

- **Een waardevol gezinsaccount dat toevallig een app heeft:** internationaal, in eenvoudig en natuurlijk Engels, elke dag één post.
- **Start:** zodra de koppeling werkt en de eerste content is goedgekeurd. Er is geen vaste lanceringsdatum.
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

## 4. Contentpijlers en mix

> **Bijgesteld op 28 december 2026 (opdracht eigenaar):** 30% herkenbare humor, 30% praktische vragen, 20% emotie en herinneringen, 15% echte app-demo's (`content/screens/`, fictief gezin), 5% persoonlijk verhaal over het ontstaan van SameDay (alleen met feiten van de eigenaar). Minder algemene quotes. Campagne januari 2027: *31 Days of Connection* (`content/campaign.json`, `generator/campaign.mjs`). De tabel hieronder is de oude verdeling.

De planner (`generator/planner.mjs`) houdt deze mix aan over alle posts. Het is een richtlijn, die na de eerste weken bijgestuurd wordt op bewaren en delen.

| Pijler | Aandeel | Formats |
|--------|---------|---------|
| **Gespreksvragen** (`conversation`) | 40% | Vraag van de dag · vragenset (carrousel) · vraag met kindversie · gespreksstarters per leeftijd · weekendvraag · seizoens- en feestdagvraag · "Same question, one year later" · Reels met drie vragen of vervolgvragen |
| **Gezinshumor** (`humor`) | 20% | Herkenbare momenten (checklist) · grappige vragen · "pick one" |
| **Betekenisvol** (`emotional`) | 20% | Eigen citaten (geen citaten van bekende personen) · diepe vraag "after the plates are cleared" · één jaar later · Reel "same question, a year later" |
| **Interactief** (`interactive`) | 15% | Stellingen · dilemma's (would you rather) · tafeluitdagingen · keuzes |
| **App** (`app`) | 5% | Teasers van ✅-functies, altijd "in development" |

**Regels:**
- **Vragen** komen altijd letterlijk uit `docs/content/questions.json`. De validator controleert dat.
- **Eigen teksten** (citaten, momenten, uitdagingen, keuzes, teasers) staan in `content/bank.json` en volgen dezelfde regels. Elke tekst wordt één keer gebruikt.
- **App-functies:** alleen functies die in `docs/APP-FUNCTIONALITEITEN.md` als ✅ staan. Niets uit `docs/ROADMAP.md`. Nooit "download", "available now" of "link in bio".
- **Feestdagen en seizoenen** (`content/moments.json`): religieuze en culturele feestdagen benoemen we voor wie ze viert ("For everyone celebrating …, and anyone who wants to join in"). Seizoenen benoemen we neutraal, met beide halfronden in gedachten. Data met ⚠ (`verify`) controleren voor gebruik.
- **Deelname:** uitnodigen zonder te dwingen.
  - Wel: "Tell us below what your table said", "Send this to the person you have dinner with", "Save it for dinner".
  - Nooit: "comment YES", "tag 3 friends", of vragen naar namen, leeftijden, foto's of andere herkenbare details van kinderen.
- **Geen herhaling** van vragen, captions, citaten of concepten. De geschiedenis staat in `content/history.json`.

## 5. Ritme (groeifase, sinds 11 december 2026)

- **Elke dag één feedpost.** Vanaf 2 januari 2027 per week 4 Reels en 3 carrousels, zodat de eigenaar één handeling per dag heeft:

  | Dag | Format | Tijd (Amsterdam) |
  |-----|--------|------------------|
  | zondag, woensdag, vrijdag | Reel (met de hand) | 20:00 (14:00 New York) |
  | maandag, dinsdag, donderdag, zaterdag | carrousel (automatisch) | 16:00 (10:00 New York) |
  | carrouseldagen | Story met sticker (met de hand) | 17:00 |

  De tijden zijn startwaarden; bijstellen op basis van Insights en de groeibriefings (`groei/README.md`).
- **Geen losse afbeeldingen meer in de feed.** Een vraag wordt een carrousel (vraag, kindversie, vervolgvragen, slot). Losse beelden die al zijn goedgekeurd, dienen als Story.
- **Reels zijn het groeikanaal:** echte bewegende video met een sterke openingszin in de eerste seconde, subtiele animaties (tekst per woord, regels die één voor één verschijnen, rustige overgangen) en een audiosuggestie. Geen AI-foto's, geen mensen in beeld, altijd met het familietafel-logo.
- **Carrousels zijn het archief** dat mensen bewaren en doorsturen.
- **Stories** elke dag: dezelfde vraag in 9:16, in wisselende composities, of een los goedgekeurd beeld.
  - Een poll-, slider- of vraagsticker kan niet via de API. De handmatige stap staat in `<id>-story.txt`.
  - Stickers vragen nooit naar antwoorden van kinderen.
- **Weekend:** een weekendvraag of een lichter format.
- **Bijzondere momenten** gaan voor op het ritme.

## 6. Visuele regels (vertaling van de Brand Kit)

- **Alleen** kleuren en lettertypen uit `brand/tokens.css`; pictogrammen, doodles en logo uit `brand/`. Geen emoji, geen stockfoto's, geen gradients, geen 3D.
- **Afwisseling:** 22 templates in `generator/designs.mjs`, elk met een eigen compositie: grote typografie, tekstballon, plakbriefje, boog, cirkel, gesplitst vlak, donker vlak, kaartenstapel, versus, meter, citaat, checklist, regels, leeftijden, een jaar later, telefoon, keuzeraster, stempel, twee covers, genummerde lijst en eindkaart.
  - `generator/variety.mjs` kiest per post het template, de achtergrond (crème, wit, `…Soft` of inkt), de accentkleur, de logopositie (vijf posities) en de doodle.
  - Die keuze houdt rekening met de geschiedenis: het template komt niet terug binnen 4 posts en de accentkleur niet binnen 2. Achtergrond en logopositie zijn nooit gelijk aan die van de vorige post.
  - **Niet** standaard "logo linksboven, tekst in het midden, doodle eronder".
- **Vraag** in Lora (Medium of SemiBold, ook Italic voor citaten); **overline** in Inter SemiBold hoofdletters; Inter voor lopende tekst.
- **Vormen:** alleen eenvoudige vlakken in huiskleuren (cirkel, boog, blob, kaart, tape). Daarnaast de doodles, pictogrammen, hartjes, sterren en pijlen uit de Brand Kit. Geen foto's, geen AI-beelden, geen gradients.
- **Reels:** geanimeerde typografie (woord voor woord, pop, vegen, tekenen), wisselende overgangen en achtergronden, een sterke openingszin, een eindscherm met oproep, en een veilige zone voor de interface.
- **Formaat:** feed 4:5 (1080×1350). Belangrijke inhoud binnen de middelste 3:4 (1080×1440 bijgesneden tot 1012×1350), zodat het profielraster niets afknipt. Stories en Reels 9:16 (1080×1920), met 250 px vrij boven en onder voor de interface.
- **Logo: uitsluitend het officiële, goedgekeurde logo** uit `brand/logo/` (sinds 9 december 2026). Regels: `brand/README.md` → Logo.
  - Kop van posts, Stories en Reels: `sameday-horizontal-on-light` (beeldmerk naast de naam), linksboven.
  - Merkpost en eindschermen: `sameday-full-on-light` (met slogan), minstens 200 px breed.
  - Klein of als de naam al in beeld staat: `sameday-mark-on-light`.
  - Profielfoto: `output/profile/instagram-profile-name-light.png` (1080×1080): het officiële logo met naam (`sameday-name-on-light`) op crème. Keuze van de eigenaar.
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
| Volgers | Eerste streefdoel (11 december 2026) | **100 relevante, organische volgers**; nulmeting 2 volgers, 37 weergaven, 3 berichten (`groei/metingen.json`) |

Likes zijn een bijzaak. We sturen niet op volume maar op *bewaren en delen*.

## 11. Fasering

Zie `strategie/AUTOMATISERING.md` §10 voor de technische fasen 1–7.

## 12. Besluiten van de eigenaar (9 december 2026)

1. **Account:** @sameday_app bestaat. Start zodra de koppeling werkt en de eerste content is goedgekeurd.
2. **Taal:** eenvoudig, natuurlijk Engels voor een internationaal publiek van ouders. We houden de spelling van de app aan (Brits), zodat vragen letterlijk overeenkomen.
3. **Logo:** alleen het officiële logo met de gezinstafel uit `brand/logo/`.
4. **Koppeling:** de Instagram API with Instagram Login, zonder abonnementen.
5. **Goedkeuring:** eerst handmatig, met bulkgoedkeuring. Later eventueel een vetovenster van 48 uur, of volledig automatisch.
6. **Publiceren** staat uit (`PUBLISHING_ENABLED` niet `true`) tot de eigenaar het uitdrukkelijk aanzet.
7. **Workflows** en review-issues: de Social Media Manager mag `.github/workflows/social-*.yml` maken en review-issues aanmaken.
8. **Muziek:** alleen met aantoonbare commerciële rechten. Anders zonder muziek, of handmatig in de app.
9. **Kosten:** niets betaalds zonder toestemming; eerst een kostenoverzicht (zie AUTOMATISERING §3).
10. **Doel van het account (10 december 2026):**
    - @sameday_app is er om de app te promoten, organisch.
    - Het account is niet bedoeld voor advertentie-inkomsten: geen monetisatie, geen betaalde samenwerkingen en geen gesponsorde content.
    - Advertenties of het promoten van posts horen niet bij de automatisering. Doet de eigenaar dat ooit, dan doet hij het zelf, apart en handmatig.

11. **Groeifase (11 december 2026):**
    - Eerste streefdoel: 100 relevante, organische volgers.
    - Ritme: 4 Reels en 3 carrousels per week, elke dag minimaal één Story (§5).
    - Focus: herkenbare gezinssituaties, emotionele content, praktische gespreksvragen en het unieke SameDay-concept. Content die ouders willen bewaren en doorsturen.
    - Thema's in december en januari: kerst en de jaarwisseling.
    - **ChatGPT is Growth Manager** en stuurt via de eigenaar elke maandag een groeibriefing. De Social Media Manager verwerkt die in de kalender volgens `groei/README.md`, binnen alle regels.
    - Elke dag een kant-en-klaar publicatiepakket (beelden of video, caption, hashtags, tijd, audio en Story). De eigenaar plaatst met de hand; niets gaat automatisch.

## 13. Publiek opbouwen vóór de lancering van de app

- **Eerst waarde:** elke post moet bruikbaar zijn aan tafel, ook zonder app. Dat is de reden om te volgen.
- **Bewaren en delen** zijn de groeimotor. Elke post krijgt een concrete reden om hem te bewaren ("Save it for Sunday dinner") of door te sturen ("Send this to the person you have dinner with").
- **Reels** vier keer per week voor bereik buiten de volgers (§5). Een sterke openingszin in de eerste seconde.
- **Series** die terugkomen, zodat mensen weten wat ze kunnen verwachten:
  - een weekendvraag;
  - "Same question, one year later";
  - een tafeluitdaging.
- **Reageren:** elke reactie verdient een warm antwoord. De eigenaar beslist of de Social Media Manager antwoorden mag voorbereiden.
- **Samenwerken (later, met toestemming):** delen door leerkrachten, opvang en gezinsaccounts. Geen betaalde promotie, giveaways of gekochte volgers.
- **Wachtlijst:** pas als er een website of formulier is (nog niet), zonder persoonsgegevens te verzamelen via Instagram.
- **Meetpunten:** bewaren per bereik, delen per bereik, kijkduur van Reels, groei van volgers.

## 14. Later (nog niet bouwen, geen beloftes of datums)

- **Lancering van de app:** downloadlink, link in bio en een lanceringsreeks. Pas als `src/config/links.ts` een link bevat.
- **Testgezinnen** werven.
- **Fysieke gesprekskaarten** en **jaarlijkse herinneringsalbums**: dit zijn ROADMAP-onderwerpen. De validator blokkeert ze tot ze ✅ zijn.
- **Website.**
- **Hergebruik:** de generator (templates, variatie, planner, wachtrij) is zo opgezet dat hij later ook voor deze kanalen te gebruiken is.
