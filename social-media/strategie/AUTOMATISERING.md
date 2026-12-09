# Voorstel: volledig geautomatiseerde contentworkflow

> Status: **voorstel, ter goedkeuring**. Er is niets gekoppeld aan Instagram of Meta, en er wordt niets gepubliceerd.
> Stand: 9 december 2026. Gebaseerd op de officiële documentatie van Meta (bronnen onderaan). Meta past limieten en namen geregeld aan: de punten met *(controleren)* verifieer ik tijdens de bouw opnieuw in de live documentatie.

## 1. Samenvatting

- **Koppeling:** de officiële **Instagram API with Instagram Login** (Business Login for Instagram). Gratis, werkt zonder Facebook-pagina, en voor je eigen account is **geen App Review** nodig (Standard Access).
- **Kosten:** **geen extra maandabonnement.** De Meta-API is gratis. Inplannen en publiceren gebeuren met GitHub Actions binnen het gratis tegoed, en het genereren met een geplande Claude-taak binnen je bestaande Claude-abonnement.
- **Workflow:**
  1. Elke dag maakt het systeem automatisch nieuwe content voor over drie dagen.
  2. Het controleert die content.
  3. Jij krijgt een melding met de preview.
  4. Zonder bezwaar wordt de post op het geplande tijdstip gepubliceerd.
- **Veiligheid:** de goedkeuring kan in twee standen:
  - **handmatig:** niets gaat live zonder jouw "approve";
  - **automatisch met vetovenster:** de post gaat live tenzij jij binnen 48 uur bezwaar maakt.
  - We beginnen met de handmatige stand. Een noodstop zet alles direct uit.

## 2. Welke Instagram-koppeling?

| Optie | Kosten | Wat je nodig hebt | Geschikt? |
|-------|--------|-------------------|-----------|
| **Instagram API with Instagram Login** | Gratis | Professioneel Instagram-account (Business of Creator) en een Meta-app. Geen Facebook-pagina. | **Ja, aanbevolen.** Publiceren (foto, carrousel, Reel, Story), inzichten en reacties. Kan geen advertenties of tags. |
| Instagram API with Facebook Login | Gratis | Daarnaast een Facebook-pagina die aan het Instagram-account gekoppeld is | Kan, maar is onnodig ingewikkeld voor ons |
| Meta Business Suite (handmatig inplannen) | Gratis | Alleen een account | Goed als tijdelijke stap, maar niet automatisch |
| Externe planners (Buffer, Later e.d.) | Maandabonnement | Extra account bij een derde partij | Nee: kost geld en zet data bij een derde |
| Instagram Basic Display API | – | – | Bestaat niet meer (gestopt december 2024) |

**Wat de aanbevolen API kan, en wat dat voor SameDay betekent:**

| Onderdeel | Feit volgens Meta | Gevolg voor ons |
|-----------|-------------------|-----------------|
| Host en rechten | `graph.instagram.com`, rechten `instagram_business_basic`, `instagram_business_content_publish`, en voor analyse `instagram_business_manage_insights` | Precies wat we nodig hebben; geen rechten voor berichten of advertenties aanvragen |
| Toegang | Standard Access volstaat als de app alleen je eigen account bedient; geen App Review of bedrijfsverificatie nodig | Geen wachttijd bij Meta |
| Publicatielimiet | 50 posts per 24 uur volgens de referentie, 100 volgens de gids; een carrousel telt als één *(controleren)* | Wij publiceren 1–2 per dag: ruim binnen de limiet. De publisher vraagt de limiet vooraf op (`content_publishing_limit`) |
| Beeldformaat | Alleen **JPEG**, maximaal 8 MB, verhouding tussen 4:5 en 1,91:1 | Onze posts zijn 1080×1350 (4:5): past. De generator exporteert JPEG naast PNG |
| Carrousel | Maximaal 10 items; alle slides worden bijgesneden naar de verhouding van de eerste | Onze carrousels hebben 2–7 slides, allemaal 4:5 |
| Media-URL | Media moeten op een **openbare URL** staan; Instagram haalt ze zelf op | Zie hoofdstuk 4: tijdelijke, gratis hosting |
| Stories | Publiceren kan (`media_type=STORIES`), maar **zonder stickers** (geen poll, link of locatie) | Stories gaan automatisch; een poll voeg je zo nodig zelf toe in de app |
| Reels | Publiceren kan (`media_type=REELS`, `video_url`). De muziekbibliotheek van Instagram is via de API niet beschikbaar *(controleren)* | Kies per Reel: automatisch met rechtenvrije muziek die we zelf toevoegen, of zelf plaatsen met muziek uit de app |
| Inplannen | De API publiceert direct; inplannen doe je zelf | GitHub Actions publiceert op het geplande tijdstip |
| Toegangstoken | Long-lived token, 60 dagen geldig, te verlengen met `refresh_access_token` (na 24 uur, vóór het verloopt) | Een wekelijkse taak verlengt het token automatisch |
| Inzichten | Per post o.a. `views`, `reach`, `saved`, `shares`, `likes`, `comments`, `total_interactions`. `impressions` en `plays` zijn afgeschaft; Story-cijfers zijn maar 24 uur beschikbaar | We meten wat de strategie belangrijk vindt: bewaren en delen per bereik. Story-cijfers halen we binnen 24 uur op |

## 3. De workflow, dag voor dag

```
 06:00 UTC  GENEREREN   (geplande Claude-taak, binnen je Claude-abonnement)
            ├─ werksessie.sh: Brand Kit en documentatie synchroniseren met de app-branch
            ├─ planner.mjs: kiest de content voor D+3 (weekritme, geen herhaling, feestdagen)
            ├─ schrijft originele captions in de toon van de merkstrategie
            ├─ render.mjs: beelden (PNG + JPEG), Stories, Reels (mp4)
            └─ commit op branch social-media, status "pending-review"

 06:15 UTC  CONTROLEREN  (automatisch, zelfde taak)
            ├─ validate.mjs: merk-, inhouds- en claimregels (blokkeert bij fouten)
            ├─ tweede, onafhankelijke controle van tekst en beeld door Claude met een checklist
            │   (toon, geen gezinsgegevens, alleen ✅-functies, geen claims, beeld leesbaar)
            └─ bij twijfel: status "needs-human", nooit automatisch door

 06:30 UTC  MELDEN
            └─ één GitHub-issue per dag ("Review 2026-12-20") met beelden, caption en hashtags;
               je krijgt een melding in de GitHub-app op je telefoon

 overdag    GOEDKEUREN   (jij, in de GitHub-app, één reactie)
            ├─ /approve          → status "approved"
            ├─ /reject <reden>   → status "rejected", de planner kiest iets anders
            └─ /edit <tekst>     → nieuwe caption, opnieuw gecontroleerd
            Stand "vetovenster": zonder reactie binnen 48 uur wordt het item vanzelf "approved"

 15:00 UTC  PUBLICEREN   (GitHub Actions, gratis tegoed)
            ├─ alleen items met status "approved" en de datum van vandaag
            ├─ JPEG/mp4 tijdelijk op een openbare URL zetten
            ├─ container maken → wachten tot hij klaar is → media_publish
            ├─ media-id en tijd terugschrijven, status "published"
            └─ tijdelijke bestanden weer verwijderen

 dagelijks  METEN
            ├─ inzichten van de afgelopen posts ophalen → analytics/<maand>.json
            └─ maandag: weekrapport + voorstel om pijlers en tijdstip bij te sturen
```

## 4. Techniek, zonder abonnementskosten

| Onderdeel | Keuze | Kosten |
|-----------|-------|--------|
| Content maken en controleren | Geplande Claude Code-taak (dagelijks), werkt in deze repository op branch `social-media` | Binnen je bestaande Claude-abonnement |
| Inplannen en publiceren | GitHub Actions-workflow met een tijdschema, in jouw repository | Gratis tegoed (± 150 van de 2.000 minuten per maand) |
| Openbare media-URL | Een aparte, **openbare** GitHub-repository `sameday-media` met alleen het bestand dat op dat moment gepubliceerd wordt, en dat daarna weer wordt verwijderd | Gratis |
| Goedkeuren | GitHub-issues en reacties (ook in de mobiele GitHub-app) | Gratis |
| Geheimen | GitHub Actions-secrets: `IG_ACCESS_TOKEN`, `IG_USER_ID`. Alleen jij beheert ze | Gratis |
| Noodstop | Repository-variabele `PUBLISHING_ENABLED` (standaard `false`) | – |

**Waarom geen Supabase of eigen server:** de database van de app blijft gescheiden van marketing (privacy), en een server kost geld en onderhoud.

**Alternatief voor de media-URL:** een gratis bucket bij Cloudflare R2 (10 GB gratis). Dat vraagt een extra account; de openbare GitHub-repository niet.

## 5. Veiligheidsregels in het ontwerp

1. **Geen publicatie zonder status `approved`.** Dat wordt gezet door jouw `/approve`, of in de stand "vetovenster" door het verlopen van 48 uur zonder bezwaar. De publisher controleert ook `approvedBy`.
2. **Alleen jouw GitHub-account** kan goedkeuren; reacties van anderen worden genegeerd.
3. **Noodstop:** `PUBLISHING_ENABLED=false` stopt alle publicaties direct, zonder codewijziging.
4. **Dubbele controle:** eerst de vaste regels (`validate.mjs`), daarna een onafhankelijke inhoudelijke controle. Twijfel betekent nooit automatisch publiceren.
5. **Geheimen** staan alleen in GitHub Actions. Ze staan nooit in de repository of in de chat, en nooit in de omgeving van de Social Media Manager.
6. **Geen persoonlijke gegevens:** inzichten worden alleen als cijfers per post opgeslagen. Namen of reacties van volgers bewaren we niet.
7. **Limieten:** maximaal 2 publicaties per dag; de publisher vraagt de limiet van Meta vooraf op.
8. **Herleidbaar:** van elke publicatie staan media-id, tijdstip en goedkeurder in `content/`.

## 6. Stappenplan voor jou: Instagram en Meta instellen

Doe dit pas nadat je dit voorstel hebt goedgekeurd. Plak tokens of wachtwoorden **nooit in de chat**; je zet ze zelf rechtstreeks in GitHub.

**A. Instagram-account (± 15 minuten, in de Instagram-app)**
1. Maak een nieuw account aan met de gekozen naam, bijvoorbeeld `samedayquestion` (eerst controleren of die vrij is).
2. Profielfoto: `brand/logo/png/instagram-profile-light.png`.
3. Naam `SameDay`, bio zoals in de preview, geen link.
4. Zet tweestapsverificatie aan: *Instellingen → Accountcentrum → Wachtwoord en beveiliging → Tweestapsverificatie*.
5. Zet het account om naar een professioneel account: *Instellingen → Accounttype en tools → Overstappen naar professioneel account*.
   - Kies **Bedrijf**. Creator kan ook, maar Bedrijf geeft de meeste inzichten.
   - Kies een categorie zoals "App-pagina" of "Product/dienst".
   - Koppelen aan een Facebook-pagina is **niet** nodig.

**B. Meta-ontwikkelaarsaccount en app (± 20 minuten, op developers.facebook.com)**
1. Log in op developers.facebook.com en registreer je als ontwikkelaar (eenmalig: telefoonnummer en e-mail bevestigen).
2. Ga naar *Mijn apps → App maken*:
   - kies het gebruiksdoel voor Instagram, iets als "Berichten en content beheren op Instagram" (de naam verandert soms);
   - noem de app `SameDay Publisher`;
   - vraagt Meta om een bedrijfsportfolio, maak er dan een aan op naam van SameDay.
3. Open in de app *Instagram → API-instellingen met Instagram-login* en kies bij "Toegangstokens genereren" **Account toevoegen**. Log in met het SameDay-Instagramaccount en sta de gevraagde rechten toe:
   - basis;
   - content publiceren;
   - inzichten.
4. Wordt het account niet geaccepteerd? Voeg het toe als **Instagram-tester**:
   - in Meta: *App-rollen → Rollen → Instagram-testers*;
   - accepteer de uitnodiging in Instagram via *Instellingen → Websitemachtigingen / Apps en websites → Uitnodigingen voor testers*.
5. Laat de app in **ontwikkelmodus**. Voor je eigen account is geen App Review nodig. Vraagt Meta toch om de app live te zetten, dan is een privacybeleid-URL nodig: vraag het mij en ik bereid een voorstel voor (juridische controle door jou).
6. Noteer de **Instagram-gebruikers-ID** die bij het account staat. Die is niet geheim.

**C. GitHub (± 10 minuten)**
1. Maak een **openbare** repository `sameday-media` aan, leeg, voor tijdelijke media. Ik kan dat ook doen als je erom vraagt.
2. Ga in `yvovdtol/sameday-app` naar *Settings → Secrets and variables → Actions*:
   - **secret** `IG_ACCESS_TOKEN`: het token uit stap B3, rechtstreeks uit Meta geplakt;
   - **secret** `IG_USER_ID`: de ID uit stap B6;
   - **secret** `MEDIA_REPO_TOKEN`: een fine-grained token met alleen schrijfrechten op `sameday-media`;
   - **variabele** `PUBLISHING_ENABLED` = `false`;
   - **variabele** `APPROVAL_MODE` = `manual` (later eventueel `veto-48h`).
3. Installeer de GitHub-app op je telefoon en zet meldingen aan voor deze repository.

**D. Zeggen dat het klaar is.** Daarna bouw en test ik:
1. eerst in **droogmodus**: alles behalve de echte publicatie;
2. dan één testpost die jij vooraf goedkeurt;
3. pas daarna zet jij `PUBLISHING_ENABLED` op `true`.

## 7. Wat ik bouw, en in welke volgorde

| Fase | Inhoud | Afhankelijk van |
|------|--------|-----------------|
| **1. Nu klaar** | Planner (30 dagen), generator, validatie, interactieve previewpagina | – |
| **2. Dagelijkse generatie** | Geplande Claude-taak: synchroniseren, plannen, captions schrijven, renderen, controleren, review-issue maken; JPEG-export | Jouw akkoord op dit voorstel |
| **3. Publiceren** | Publisher en tokenvernieuwing in GitHub Actions, droogmodus, testpost | Stappen A–C hierboven; workflowbestanden in `.github/workflows/` (buiten mijn map: via een verzoek aan de app-sessie of door jou) |
| **4. Meten en bijsturen** | Dagelijkse inzichten, weekrapport, planner leert van bewaren en delen per pijler | Fase 3 |
| **5. Vetovenster** | Automatisch publiceren zonder reactie na 48 uur | Na minstens 4 weken zonder afgekeurde items, en alleen op jouw verzoek |

## 8. Beslissingen voor jou

1. Akkoord met de **Instagram API with Instagram Login** en deze opzet zonder abonnementen?
2. Goedkeuring: starten met **handmatig** (`/approve`) en later eventueel het **vetovenster**?
3. **Reels:** automatisch met rechtenvrije muziek, of zelf plaatsen met muziek uit de Instagram-app (aanbevolen voor bereik)?
4. Mag de Social Media Manager review-issues aanmaken in de repository?
5. `CLAUDE.md` zegt nu dat de Social Media Manager geen social-media-API's aanroept. In dit ontwerp blijft dat zo: alleen GitHub Actions met jouw geheimen praat met Meta. Akkoord?

## Bronnen

- [Instagram Platform – overzicht](https://developers.facebook.com/documentation/instagram-platform/overview)
- [Instagram API with Instagram Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login.md)
- [Business Login for Instagram](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-instagram-login/business-login)
- [App Review voor de Instagram API](https://developers.facebook.com/documentation/instagram-platform/app-review)
- [Content Publishing](https://developers.facebook.com/documentation/instagram-platform/content-publishing)
- [IG User Media (parameters, formaten)](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/media)
- [IG User Content Publishing Limit](https://developers.facebook.com/documentation/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit)
- [Stories publiceren via de Content Publishing API](https://developers.facebook.com/blog/post/2023/05/16/introducing-stories-publishing-to-the-content-publishing-api-on-instagram/)
- [Refresh Access Token](https://developers.facebook.com/documentation/instagram-platform/reference/refresh_access_token)
- [Instagram Media Insights](https://developers.facebook.com/documentation/instagram-platform/reference/instagram-media/insights)
- [Changelog Instagram Platform](https://developers.facebook.com/documentation/instagram-platform/changelog)
