# Automatisering: van idee tot gepubliceerde post

> Stand: 9 december 2026. Dit document beschrijft wat gebouwd is, wat nog getest moet worden (⚠) en wat jij moet doen.
> **Publiceren staat uit** (`PUBLISHING_ENABLED` is niet `true`). Er wordt niets gepubliceerd zonder jouw uitdrukkelijke toestemming.

## 1. Samenvatting

| Stap | Wat | Waar | Status |
|------|-----|------|--------|
| 1. Genereren | Kalender ≥ 35 dagen vooruit, mix 40/20/20/15/5, bijzondere momenten, geen herhaling | `generator/planner.mjs`, workflow `social-generate` (dagelijks 05:23 UTC) | ✅ gebouwd, lokaal getest |
| 2. Brand Kit | Sync met de app-branch vóór elke run; vingerafdruk veranderd → alles opnieuw renderen | `sync-brand.sh`, `render.mjs --missing` | ✅ |
| 3. Controles | Spelling- en toonregels, emoji, claims, ROADMAP-functies, letterlijke vragen, hashtags, logo, kleuren, variatie | `generator/validate.mjs`, `variety.mjs` | ✅ |
| 4. Renderen | Posts, carrousels, Stories (9:16) en geanimeerde Reels (mp4, 30 fps) | `generator/render.mjs`, `reelfx.mjs` | ✅ |
| 5. Teksten | Caption, hashtags (1–5), alt-tekst per item | planner | ✅ |
| 6. Beoordelen | Beheerpagina: goedkeuren, afwijzen, opnieuw maken, ook in bulk; via een GitHub-issue | `preview/index.html`, workflow `social-review` | ✅ gebouwd, ⚠ werkt pas na samenvoegen in `main` |
| 7. Publiceren | Alleen goedgekeurd, op datum en tijd, zonder dubbele posts, met noodstop | `generator/publish.mjs`, workflow `social-publish` (15:07 UTC) | ✅ gebouwd, getest met nep-API; ⚠ echte test nodig |
| 8. Resultaat | Media-ID, link, fouten per item | `content/queue.json` | ✅ |
| 9. Statistieken | Volgers en per post de officiële metrics | `generator/insights.mjs collect`, workflow `social-insights` | ✅ gebouwd, ⚠ metricnamen testen |
| 10. Weekrapport | Groei, bereik, bewaren, delen, Reels, beste formats en tijden, verbeterpunten | `insights.mjs report` → `rapporten/` | ✅ gebouwd |

## 2. Wie doet wat

```
            ┌───────────── jij (eigenaar) ─────────────┐
            │ beheerpagina → GitHub-issue met /approve │
            └──────────────────────┬───────────────────┘
                                   ▼
social-generate (dagelijks) → social-review (bij elk issue) → social-publish (15:07 UTC) → social-insights (dagelijks, rapport op maandag)
   plannen, renderen              status in queue.json          alleen 'approved' +           cijfers in insights.json
   (geen AI, geen publicatie)                                    PUBLISHING_ENABLED +          rapporten/JJJJ-Www.md
                                                                 noodstop uit
Claude (Social Media Manager): nieuwe teksten voor de voorraad, beoordeling van concepten, strategie, verzoeken.
```

- **De Social Media Manager-sessie** roept zelf nooit Instagram, Meta, Supabase of Expo aan en kent geen geheimen.
- **Alleen GitHub Actions** praat met Instagram, met de geheimen die jij in GitHub zet.
- Alle bestanden van de workflows staan in `.github/workflows/social-*.yml` (eigendom van de Social Media Manager, zie verzoek `verzoeken/2026-12-09-workflows.md`).

## 3. Claude en automatische generatie: wat kan met je abonnement?

Uitgezocht in de documentatie van Claude Code (code.claude.com, december 2026). Vier onderdelen apart:

| Onderdeel | Heeft het AI nodig? | Hoe het nu draait | Kosten |
|-----------|--------------------|-------------------|--------|
| Genereren van posts uit de vragenbibliotheek en de voorraad | Nee: regelgebaseerd | GitHub Actions, dagelijks | Gratis (binnen de gratis Actions-minuten) |
| Renderen (beeld, video) | Nee | GitHub Actions | Gratis |
| Publiceren | Nee | GitHub Actions | Gratis |
| Analyseren en weekrapport | Nee (vaste regels) | GitHub Actions | Gratis |
| **Nieuwe teksten bedenken** (citaten, momenten, uitdagingen, keuzes, teasers), concepten kritisch beoordelen, strategie bijsturen | **Ja** | Claude | zie hieronder |

**Opties voor het AI-deel:**

| Optie | Hoe | Kosten | Beperkingen |
|-------|-----|--------|-------------|
| **A. Geplande Claude-taak op je abonnement** (aanbevolen om mee te starten) | Een *scheduled task / routine* in Claude Code op het web (claude.ai/code, of `/schedule`). Draait in de cloud, ook als je Claude niet opent. Bijvoorbeeld wekelijks: voorraad aanvullen, concepten nalopen, verzoeken schrijven. | Geen extra kosten; telt mee in je gewone gebruikslimiet van Pro/Max | Onderzoeksfase (*research preview*); minimaal elk uur; staat je limiet vol, dan wordt de run overgeslagen (of gaat hij van extra tegoed af als je dat hebt aangezet). Kan blijven hangen op een toestemmingsvraag. |
| **B. Anthropic API-sleutel** | Een kleine stap in GitHub Actions roept de API aan | Ongeveer **$1 per maand** (Sonnet, ± 30 korte runs; met Batch ± $0,60). Minimale aankoop $5 tegoed | Apart betaalaccount op console.anthropic.com; sleutel als GitHub-geheim. **Niet zonder jouw toestemming.** |
| C. Geen AI | Alleen de regelgebaseerde generator | Gratis | De voorraad eigen teksten raakt op (zie §4); daarna alleen vragenposts |

- Een `claude setup-token`-token in GitHub Actions is technisch mogelijk, maar onbeheerd gebruik met een abonnement is in de voorwaarden niet uitdrukkelijk toegestaan. **Dat gebruik ik niet.**
- **Mijn advies:** start met A (wekelijks, niet dagelijks, dus weinig verbruik) plus C als vangnet. Overweeg B pas als A te vaak wordt overgeslagen.

**Besluit (9 december 2026): optie A.** Ingericht en gecontroleerd:

- **Zelfstandig, zonder wekelijkse sessie van jou.** De geplande taak *SameDay social: wekelijkse contentronde* start elke **zondag om 19:47 (Amsterdam)** een nieuwe cloudsessie op je abonnement. Je hoeft Claude niet te openen. Je krijgt een pushmelding als de run klaar is.
- **Wat de taak doet:** Brand Kit en `docs/WIJZIGINGEN.md` bijlezen; `bank.json` aanvullen tot minstens 6 ongebruikte teksten per groep; validator en tests; openstaande concepten kritisch beoordelen (zonder de wachtrij te wijzigen); goedgekeurde voorraad meten; rapport in `rapporten/<jaar>-W<week>-contentronde.md` en zo nodig verzoeken in `verzoeken/`. Commit op `social-media`.
- **Wat de taak nooit doet:** publiceren, Instagram/Meta/Supabase/Expo aanroepen, statussen wijzigen, GitHub-instellingen aanpassen, geheimen gebruiken.
- **Beheren:** de taak staat in Claude Code op het web onder geplande taken (routines). Daar kun je hem pauzeren, aanpassen of verwijderen.
- **Beperkingen:** onderzoeksfase; telt mee in je gebruikslimiet; bij een volle limiet wordt de run overgeslagen. De runomgeving is `Default` (zonder geheimen). Mocht een push naar `social-media` geweigerd worden, dan pusht de taak naar een eigen branch en meldt dat; ik haal het dan binnen.
- **Voorraad goedgekeurde content (besluit):** altijd **minstens 14 dagen** aaneengesloten goedgekeurd. De beheerpagina telt dat (rood omrand onder 14), de planner waarschuwt, het weekrapport zet het bovenaan als actie, en de wekelijkse contentronde meldt het. Zo maakt een overgeslagen Claude-run niets uit.

## 4. Voorraad en herhaling

- **Vragen:** 101 in de bibliotheek. De planner gebruikt er ± 25 per maand. Over ± 3 maanden zijn ze op; daarna dien ik via `verzoeken/` een verzoek in voor nieuwe vragen. Herhaling als format ("Same question, one year later") blijft daarna mogelijk.
- **Eigen teksten** (`content/bank.json`): 10 citaten, 8 momenten, 6 uitdagingen, 6 keuzes, 4 app-teasers. Genoeg voor ± 6 weken; aanvullen met optie A.
- **Geschiedenis** (`content/history.json`): elk gegenereerd item met vragen, teksten, hook, uiterlijk en status.
  - Gebruikte vragen en teksten komen niet terug.
  - Afgewezen en vervangen concepten worden nooit hergebruikt.
  - Alleen verlopen voorstellen (nooit beoordeeld) komen terug in de voorraad.

## 5. Goedkeuren

- **Nu:** handmatig, met bulk. Op de beheerpagina vink je items aan en kies je *Goedkeuren*, *Afwijzen…* of *Opnieuw maken*.
  - Er opent een vooraf ingevuld GitHub-issue. Na *Submit new issue* verwerkt `social-review` het besluit en sluit het issue.
  - Ook mogelijk: *Goedkeuren t/m datum* (`/approve until 2026-12-31`).
- **Commando's:** `/approve P01 A261224`, `/approve all`, `/approve until JJJJ-MM-DD`, `/reject A261226 reden`, `/regenerate A261228`, `/stop`, `/resume`.
- **Alleen jij:** issues of reacties van anderen worden genegeerd. De tekst wordt nooit als code uitgevoerd.
- **Later** (alleen op jouw verzoek): een vetovenster van 48 uur (`APPROVAL_MODE=veto-48h`), of volledig automatisch. Pas na minstens vier weken zonder afgewezen items.

## 6. Instagram API: wat geverifieerd is en wat nog getest moet worden

De Meta-ontwikkelaarssite was vanuit deze omgeving niet bereikbaar. De feiten komen uit zoekresultaten van de officiële documentatie. Alles met ⚠ test ik in de droge run en de testpublicatie (fase 5).

| Onderdeel | Volgens Meta | Status |
|-----------|--------------|--------|
| Koppeling | Instagram API with Instagram Login, host `graph.instagram.com`, geen Facebook-pagina nodig | bevestigd in meerdere bronnen |
| Account | Professioneel account (Bedrijf of Creator) | bevestigd |
| Rechten | `instagram_business_basic`, `instagram_business_content_publish`, `instagram_business_manage_insights` | bevestigd |
| Toegang | Standard Access voor je eigen account, geen App Review nodig | bevestigd; ⚠ Meta kan om een privacybeleid-URL vragen |
| Posts | `POST /me/media` (image_url) → `POST /me/media_publish` | bevestigd |
| Afbeeldingen | Alleen JPEG, ≤ 8 MB, 4:5 tot 1,91:1. De publisher zet PNG om naar JPEG. | bevestigd |
| Alt-tekst | `alt_text` bij afbeeldingen | ⚠ testen (relatief nieuw) |
| Carrousel | ≤ 10 items, `is_carousel_item`, daarna `media_type=CAROUSEL` | bevestigd |
| Stories | `media_type=STORIES`, **geen stickers** (poll, vraag, slider) via de API | bevestigd; handmatige stap staat in `<id>-story.txt` |
| Reels | `media_type=REELS`, `video_url`, MP4 H.264 + AAC. Onze Reels zijn 15–25 s, 1080×1920, 30 fps. | ⚠ `share_to_feed` en coverkeuze testen |
| Muziek | De muziekbibliotheek van Instagram is via de API niet beschikbaar | ⚠ waarschijnlijk; zie §7 |
| Inplannen | De API publiceert direct; het tijdstip regelt de workflow | bevestigd |
| Limiet | 50 per 24 uur (referentie) of 100 (gids). De publisher vraagt `content_publishing_limit` op. | ⚠ verschil in bronnen |
| Status container | `status_code`: FINISHED, IN_PROGRESS, ERROR, EXPIRED | bevestigd |
| Token | Long-lived, 60 dagen; verlengen met `refresh_access_token` (`grant_type=ig_refresh_token`) als het minstens 24 uur oud is | bevestigd; workflow `social-token` op de 1e en 15e |
| Inzichten | `views`, `reach`, `likes`, `comments`, `saved`, `shares`, `total_interactions`, Reels ook `ig_reels_avg_watch_time`. `impressions` en `plays` zijn vervallen. | ⚠ namen testen; onbekende metrics worden overgeslagen en gemeld |
| Story-cijfers | Alleen 24 uur beschikbaar | bevestigd; nog niet opgehaald (fase 7) |
| API-versie | `v23.0` (instelbaar via `IG_API_VERSION`) | ⚠ bij eerste test controleren |

## 7. Reels en muziek

- **Opbouw van een Reel:**
  - Sterke openingszin in de eerste seconde, tekst die woord voor woord binnenkomt, wisselende overgangen (vegen, schuiven, cirkel, zoom).
  - Een eindscherm met logo en een oproep.
  - Alles binnen de veilige zone: 84 px boven, 150 px onder en 44 px rechts (logisch, 360×640).
- **Muziek:** de video's hebben een stil geluidsspoor. Muziek uit de Instagram-bibliotheek kan alleen via de Instagram-app. Twee keuzes per Reel:
  1. **Automatisch zonder muziek** (of later met een eigen nummer waarvan we aantoonbaar de commerciële rechten hebben, bijvoorbeeld zelf gemaakt of met een licentie waar commercieel gebruik op social media expliciet in staat; licentiebewijs in `content/muziek/`).
  2. **Handmatig:** de workflow publiceert de Reel niet. Jij plaatst hem in de app met muziek uit de Instagram-bibliotheek: download de mp4 van de beheerpagina en kies muziek. Let op: voor bedrijfsaccounts is die bibliotheek beperkt tot rechtenvrije nummers.
- Voorlopig staan alle Reels op keuze 1. Markeer een Reel met `"manual": true` in `reels.json` als je hem zelf wilt plaatsen.

## 8. Veiligheid

| Risico | Maatregel |
|--------|-----------|
| Per ongeluk publiceren | Drie sloten: `PUBLISHING_ENABLED=true` (repovariabele), status `approved`, noodstop uit. Handmatig starten is standaard een droge run. |
| Noodstop | Elk van deze drie werkt: `PUBLISHING_ENABLED` op `false`; een issue met `/stop`; in Actions de workflow `social-publish` uitschakelen. |
| Dubbele publicatie | Status `publishing` en `containerId` worden vóór het publiceren opgeslagen. Na een afgebroken run zoekt de publisher eerst de post op Instagram op (zelfde caption). Eén workflow tegelijk (`concurrency`). `failed` wordt nooit automatisch herhaald. |
| Mislukte publicatie | Status `failed` met de foutmelding in `queue.json`, zichtbaar op de beheerpagina. Opnieuw proberen: opnieuw goedkeuren (`/approve <id>`). |
| Geheimen | Alleen als geheimen in de GitHub-omgeving `instagram` (zie §8a): `IG_ACCESS_TOKEN`, `MEDIA_REPO_TOKEN`, `SECRETS_PAT`. Alleen jobs op `main` kunnen ze lezen. Nooit in bestanden, logs of de chat. Het token wordt in logs gemaskeerd. |
| Persoonlijke gegevens | Content bevat alleen bibliotheekvragen en algemene teksten; de validator blokkeert links en claims. Geen namen, antwoorden of foto's. |
| Openbare media | Alleen goedgekeurde bestanden, en alleen tijdens het publiceren, in de openbare repository `sameday-media`. `assertUploadable` in `publish.mjs` weigert elk item dat niet `approved`/`publishing` is, elk bestand buiten `social-media/output/` (of de tijdelijke JPEG-map) en alles behalve JPEG/MP4 (getest). Bestanden worden direct na publicatie verwijderd; een opruimworkflow in `sameday-media` verwijdert alles ouder dan 24 uur. `robots.txt` weert zoekmachines; alleen de ophalers van Meta mogen `/media/` lezen. |
| Onbevoegde besluiten | `social-review` verwerkt alleen issues en reacties van de repository-eigenaar. |
| Brand Kit veranderd | `social-generate` synchroniseert elke dag. Bij een nieuwe vingerafdruk wordt alles opnieuw gerenderd; goedgekeurde items die nog niet zijn gepubliceerd, kun je dan opnieuw bekijken. |
| Nieuwe app-functies | De Social Media Manager leest `docs/WIJZIGINGEN.md` bij elke werksessie. De validator kent alleen ✅-functies. |

## 8a. Controle van de workflows (9 december 2026, vóór samenvoegen met main)

| Punt | Bevinding | Maatregel |
|------|-----------|-----------|
| Rechten | Stonden op workflowniveau | `permissions: {}` bovenaan; per job alleen wat nodig is (`contents: write` voor commits op `social-media`, `issues: write` alleen in `social-review`, niets in `social-token`) |
| Acties van derden | Op versietag (`@v4`), die kan verschuiven | Vastgepind op commit-SHA (checkout v4.4.0, setup-node v4.4.0), ook in `sameday-media`. Playwright vastgepind op 1.63.0 |
| Geheimen | Repogeheimen, leesbaar voor elke workflow | Jobs met geheimen (`social-publish`, `social-insights`, `social-token`) gebruiken de omgeving `instagram` en draaien alleen op `main` (`if: github.ref == 'refs/heads/main'`). Zet in de omgeving een regel *Deployment branches: main* |
| Issuetekst | Wordt via `env` doorgegeven, nooit in een script geplakt; `queue.mjs` leest alleen bekende commando's | Ongewijzigd goed. Extra: reacties op pull requests worden genegeerd |
| Wie mag besluiten | Alleen de eigenaar (`repository_owner`) | Ongewijzigd |
| Tijdslimiet | Ontbrak bij drie workflows | Overal `timeout-minutes` |
| Conflicten met de app-ontwikkelaar | Namen beginnen met `social-`; de bot pusht alleen naar `social-media`, nooit naar `main` of de app-branch; eigen concurrency-groep `social-queue`; pushes met `GITHUB_TOKEN` starten geen andere workflows; geen andere workflows in de repo | Geen conflict. Eén aandachtspunt: `social-generate` voegt de app-branch samen in `social-media` (`sync-brand.sh`). Dat raakt alleen de branch `social-media`, geen geheimen in die job |
| Code met geheimen | `social-publish` draait code van de branch `social-media` met de geheimen | Alleen jij en de bot schrijven op die branch; de app-sessie wijzigt `social-media/` nooit. Bewust geaccepteerd; extra slot: uploads alleen via `assertUploadable` |

### 8b. Tokens: zo beperkt mogelijk

| Token | Voorstel | Alternatief |
|-------|----------|-------------|
| `MEDIA_REPO_TOKEN` | **Fine-grained token**: *Only select repositories* → alleen `sameday-media`; *Repository permissions* → **Contents: Read and write** (Metadata: Read gaat automatisch mee); vervaldatum 1 jaar. Kan niets in `sameday-app`. | GitHub App alleen op `sameday-media` (kortlevende tokens, meer werk om op te zetten). Een classic token is te breed: niet gebruiken. |
| `SECRETS_PAT` | **Fine-grained token**: alleen `sameday-app`; **Environments: Read and write** (nodig voor omgevingsgeheimen ⚠ testen; werkt het niet, dan ook *Secrets: Read and write*); vervaldatum 1 jaar. Kan geen code of branches wijzigen. | **Zonder dit token:** je verlengt het Instagram-token zelf elke ± 50 dagen (2 minuten in Meta) en de workflow maakt tijdig een herinneringsissue. Veiliger, iets meer handwerk. |
| `IG_ACCESS_TOKEN` | Instagram-token met alleen *basic*, *content_publish* en *insights* | – |
| `GITHUB_TOKEN` | Automatisch, per job minimaal (zie §8a) | – |

## 9. Stappenplan voor jou

Plak tokens of wachtwoorden **nooit in de chat**: je zet ze zelf rechtstreeks in Meta of GitHub. Ik roep geen van deze diensten zelf aan.

**A. Instagram (@sameday_app, ± 10 minuten, in de Instagram-app)**
1. Profielfoto: `output/profile/instagram-profile-name-light.png` (logo met naam). Naam `SameDay`, bio zoals op de beheerpagina, geen link.
2. Zet tweestapsverificatie aan: *Instellingen → Accountcentrum → Wachtwoord en beveiliging*.
3. Zet het account om naar **professioneel**: *Instellingen → Accounttype en tools*.
   - Kies **Bedrijf**, met een categorie als "App-pagina".
   - Een Facebook-pagina is niet nodig.

**B. Meta-app (± 20 minuten, op developers.facebook.com)**
1. Registreer je als ontwikkelaar en kies *Mijn apps → App maken*, met het gebruiksdoel voor Instagram (berichten en content beheren). Naam: `SameDay Publisher`.
2. Ga naar *Instagram → API-instellingen met Instagram-login → Account toevoegen*.
   - Log in met @sameday_app en sta deze rechten toe: basis, content publiceren en inzichten.
   - Lukt dat niet? Voeg het account toe als **Instagram-tester** (*App-rollen*) en accepteer de uitnodiging in Instagram.
3. Laat de app in **ontwikkelmodus**. App Review is niet nodig voor je eigen account.
4. Genereer het **toegangstoken** en kopieer het rechtstreeks naar GitHub (stap C3). Niet in de chat.

**C. GitHub (± 15 minuten)**
1. **Workflows activeren:** maak een pull request van `social-media` naar `main` en voeg die samen.
   - Geplande workflows en issue-workflows draaien alleen vanaf de standaardbranch.
   - Wil je eerst alleen de workflows? Zeg het, dan zet ik ze op een aparte branch.
2. **Mediarepository:**
   - `yvovdtol/sameday-media` is voorbereid. Ik kon hem alleen **privé** aanmaken: zet hem op openbaar via *Settings → General → Danger Zone → Change visibility → Public*.
   - Zet GitHub Pages aan via *Settings → Pages → Deploy from a branch → main → / (root)*.
3. **Omgeving `instagram`** in `yvovdtol/sameday-app` via *Settings → Environments → New environment*. Zet *Deployment branches and tags* op *Selected branches* → `main`. Zet de geheimen hieronder in **deze omgeving** (niet als repogeheim); de variabelen mogen op repo- of omgevingsniveau. Zie §8b voor de exacte tokenrechten:

   | Soort | Naam | Waarde |
   |-------|------|--------|
   | Secret | `IG_ACCESS_TOKEN` | het token uit B4 |
   | Secret | `MEDIA_REPO_TOKEN` | een fine-grained token met alleen *Contents: Read and write* op `sameday-media` |
   | Secret | `SECRETS_PAT` | een fine-grained token met alleen *Environments: Read and write* op `sameday-app`, voor het automatisch verlengen van het Instagram-token (§8b) |
   | Variabele | `PUBLISHING_ENABLED` | `false` |
   | Variabele | `MEDIA_REPO` | `yvovdtol/sameday-media` |
   | Variabele | `MEDIA_BASE_URL` | `https://yvovdtol.github.io/sameday-media` |

4. Zet in de GitHub-app op je telefoon meldingen aan voor deze repository.

**D. Testen (fase 5, alleen met jouw toestemming in het gesprek)**
1. Start in *Actions* handmatig `social-publish` zonder het vinkje *live*. Dat is een droge run: in het logboek staat wat er gepubliceerd zou worden.
2. Jij keurt één testpost goed en zet `PUBLISHING_ENABLED` tijdelijk op `true`. Daarna start je `social-publish` met *live* aangevinkt. We controleren samen het resultaat en de ⚠-punten uit §6.
3. Zet `PUBLISHING_ENABLED` terug op `false` tot je besluit om automatisch publiceren aan te zetten (fase 6).

## 10. Fasen

| Fase | Inhoud | Status |
|------|--------|--------|
| 1 | Visuele variatie: 22 templates, variatiemotor, geanimeerde Reels, Story-varianten | ✅ klaar |
| 2 | Planner met mix, momenten en geschiedenis; wachtrij; beheerpagina met bulkgoedkeuring; review-workflow | ✅ klaar (workflow actief na samenvoegen) |
| 3 | Publisher, tokenvernieuwing, statistieken, weekrapport; getest met nep-API | ✅ klaar; ⚠-punten open |
| 4 | Instellingen bij Instagram, Meta en GitHub | **wacht op jou** (§9) |
| 5 | Gecontroleerde testpublicatie | wacht op fase 4 en jouw toestemming |
| 6 | Automatisch publiceren aanzetten (`PUBLISHING_ENABLED=true`) | jouw besluit |
| 7 | Statistieken en optimalisatie (mix en tijden bijsturen op weekrapporten) | na de eerste weken |

## 11. Meta-richtlijnen: toets vooraf (sinds 10 december 2026)

Elke nieuwe of gewijzigde automatisering die Facebook, Instagram of Meta raakt, doorloopt deze toets vóór gebruik. De uitkomst komt met bronnen in een verzoek of rapport. De eigenaar beslist.

| # | Vraag | Moet zijn |
|---|-------|-----------|
| 1 | Loopt het via een officieel gedocumenteerd endpoint van de Instagram Platform API of Graph API, met de app van de eigenaar? | Ja |
| 2 | Zijn de benodigde rechten (permissions) en het gebruiksscenario van de app daarvoor bedoeld en toegekend? | Ja |
| 3 | Blijft het ruim binnen de gedocumenteerde limieten (zoals de publicatielimiet per 24 uur en de rate limits)? | Ja |
| 4 | Is er een browser, computergebruik, scraping, een onofficiële API of een dienst van derden bij betrokken? | Nee |
| 5 | Bootst het menselijke interactie na (volgen, liken, reageren, DM's, bekijken)? | Nee |
| 6 | Gebruikt het wachtwoorden of sessiecookies in plaats van een OAuth-token? | Nee |
| 7 | Raakt het advertenties of het advertentieaccount? | Nee, tenzij de eigenaar dit apart en uitdrukkelijk goedkeurt |
| 8 | Doet een mens de eindcontrole (handmatig goedkeuren), en is er een noodstop? | Ja |
| 9 | Is de Meta-stop (`content/meta-freeze.json`) opgeheven door de eigenaar? | Ja, anders niets aanzetten |
| 10 | Zijn de bronnen (Meta-documentatie en voorwaarden) recent opnieuw gelezen, met datum? | Ja |

Is één antwoord anders dan in de kolom **Moet zijn**, dan gaat de automatisering niet aan.

### Uitkomst toets automatisch plaatsen (11 december 2026)

- **Uitkomst:** alle tien vragen zijn zoals vereist beantwoord, zie `rapporten/2026-12-10-meta-beperking-onderzoek.md`.
- **Besluit:** de eigenaar heeft op 11 december de Meta-stop opgeheven.
- **Instelling van `generator/publish.mjs`:**
  - Standaard plaatst hij alleen carrousels. Uitbreiden kan met de repovariabele `AUTO_KINDS`, bijvoorbeeld `carousel,reel`.
  - Story-beelden plaatst hij alleen als `AUTO_STORY` op `true` staat. Standaard staat dat uit, omdat stickers met de hand moeten.
  - Story-items uit de planning (Story-slot) slaat hij altijd over.
  - Items die meer dan 36 uur te laat zijn, slaat hij over.
- **Type token (aanvulling 11 december 2026):**
  - Een token dat met `IG` begint, gaat via `graph.instagram.com`.
  - Elk ander token gaat via `graph.facebook.com` met variabele `IG_USER_ID`. Dat geldt bijvoorbeeld voor het system-user token uit Meta's *Unified login*-configuratie.
  - Rechten van zo'n configuratie: alleen `instagram_basic`, `instagram_content_publish` en eventueel `instagram_manage_insights`. Geen advertentie-, berichten- of reactierechten, en geen advertentieaccount.
  - `social-token` slaat zulke tokens over, omdat ze niet verlopen.
- **Let op:** zodra het automatisch plaatsen aan staat, plaatst de eigenaar carrousels niet meer met de hand, anders verschijnen ze dubbel.

### Uitkomst toets proef zonder publiceren (12 december 2026)

- **Wat:** `publish.mjs --verify <ID>`, handmatig te starten via social-publish → Run workflow → veld *verify*.
  - Zet de dia's van één goedgekeurde carrousel klaar als container en wacht tot Instagram ze heeft verwerkt.
  - Roept `media_publish` niet aan, dus er verschijnt niets op het account.
  - De wachtrij verandert niet.
- **Aanleiding:** de eigenaar wil vóór de eerste automatische post (P06, 15 december) weten of de koppeling werkt.
- **Toets §11:**
  1. Ja: dezelfde gedocumenteerde endpoints als bij publiceren (`POST /{ig-user-id}/media` en de containerstatus), met de app van de eigenaar.
  2. Ja: `instagram_content_publish` dekt het aanmaken van containers.
  3. Ja: één proef van een paar containers. Hij telt niet mee voor de publicatielimiet, want er wordt niets gepubliceerd.
  4. Nee: geen browser, scraping of derden. Alleen GitHub Actions en de officiële API.
  5. Nee: geen interactie met andere accounts.
  6. Nee: alleen het OAuth-token uit de omgeving `instagram`.
  7. Nee: geen advertenties.
  8. Ja: alleen goedgekeurde items. De eigenaar start de proef zelf. De noodstop en `PUBLISHING_ENABLED` worden gerespecteerd.
  9. Ja: de Meta-stop is opgeheven op 11 december.
  10. Ja: de bronnen hieronder zijn op 11 december gelezen. Ongebruikte containers vervallen volgens de Content Publishing-documentatie na 24 uur.
- **Besluit:** de eigenaar vroeg om deze proef in het gesprek van 12 december.

## Bronnen

- [Instagram Platform – overzicht](https://developers.facebook.com/documentation/instagram-platform/overview)
- [Instagram API with Instagram Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login.md)
- [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- [IG User Media](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media)
- [IG User Content Publishing Limit](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit)
- [Stories via de Content Publishing API](https://developers.facebook.com/blog/post/2023/05/16/introducing-stories-publishing-to-the-content-publishing-api-on-instagram/)
- [Refresh Access Token](https://developers.facebook.com/documentation/instagram-platform/reference/refresh_access_token)
- [Instagram Media Insights](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights)
- [Changelog Instagram Platform](https://developers.facebook.com/documentation/instagram-platform/changelog)
- [Claude Code: scheduled tasks / routines](https://code.claude.com/docs/en/claude-code-on-the-web) en [Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions)
- [Anthropic API-prijzen](https://www.anthropic.com/pricing)
