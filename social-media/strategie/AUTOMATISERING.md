# Voorstel: technische automatisering

> Status: **voorstel**. Er is nog niets gekoppeld aan Instagram of een ander account. Alles hieronder vraagt per stap jouw akkoord.
> Feiten over de Instagram-API (limieten, formaten) moeten bij de bouw opnieuw worden gecontroleerd in de actuele documentatie van Meta; ze veranderen geregeld.

## 1. Wat er nu al staat (fase 0, lokaal)

```
content/posts.json, reels.json, schedule.json   ← plan en teksten (status: concept)
        │
generator/validate.mjs   ← merk-, inhouds- en claimregels (blokkeert renderen)
        │
generator/render.mjs     ← HTML-sjablonen + Brand Kit → PNG (1080×1350, 1080×1920), storyboards, mp4-preview
        │
output/ + preview/profile.html   ← ter beoordeling, niets wordt verstuurd
```

- **Bron van waarheid:** vragen komen via `questionId` uit `docs/content/questions.json`, kleuren en lettertypen uit `brand/tokens.css`, beeld uit `brand/`. Verandert de app, dan verandert de content na `sync-brand.sh` vanzelf mee.
- **Controle:** `validate.mjs` weigert onder meer emoji, eigen kleurcodes, onbekende pictogrammen, niet-letterlijke vragen, downloadoproepen, functies uit de roadmap en privacyclaims. `output/manifest.json` bevat een vingerafdruk van de Brand Kit, zodat verouderde beelden te herkennen zijn.

## 2. Doelarchitectuur

```
          ┌──────────── wekelijks ────────────┐
 1 PLAN   │ planner.mjs: kiest vragen per pijler, feestdagen, geen herhaling binnen 90 dagen
          ▼
 2 MAAK   │ teksten: sjablonen + (optioneel) Claude API, altijd gevolgd door validate.mjs
          │ beeld:   render.mjs (PNG/JPEG), Reels: Playwright-opname van CSS-animaties + ffmpeg
          ▼
 3 KEUR   │ review-pagina per week (galerij + captions) → jij keurt goed, wijzigt of weigert
          │ goedkeuring = status "approved" + approvedBy + datum in content/, via een commit
          ▼
 4 PLAATS │ publisher (GitHub Actions, dagelijks 15:00 UTC): alleen items met status "approved"
          │ en een datum van vandaag → Instagram Graph API → status "published" + media-id
          ▼
 5 MEET   │ insights (dagelijks): bereik, saves, shares, kijkduur per post → analytics/*.json
          │ weekrapport (markdown + grafiek) → stuurt de mix van pijlers en tijdstippen bij
          └───────────────────────────────────┘
```

## 3. Keuzes per onderdeel

### Teksten: sjablonen of AI?
| Optie | Voor | Tegen |
|-------|------|-------|
| **A. Sjablonen** (huidige aanpak, door mij geschreven) | Voorspelbaar, gratis, al gecontroleerd | Minder variatie op termijn |
| **B. Claude API** met vaste instructies (merkstrategie, regels) en daarna `validate.mjs` | Dagelijks verse, gevarieerde captions | API-sleutel nodig, kleine kosten (orde van enkele euro's per maand), menselijke controle blijft nodig |

**Advies:** A tot en met fase 2, daarna B voor captions. Vragen zelf blijven altijd letterlijk uit de bibliotheek.

### Publiceren
| Optie | Wat | Voor | Tegen |
|-------|-----|------|-------|
| **1. Handmatig via de Instagram-app of Meta Business Suite** | Jij plaatst de goedgekeurde batch zelf, eventueel ingepland | Geen koppeling, geen sleutels, direct mogelijk | Elke week ± 20 minuten werk |
| **2. Externe planner** (bijv. Buffer, Later) | Batch uploaden in een planningsdienst | Weinig techniek | Extra account en abonnement, gegevens bij een derde partij |
| **3. Eigen pijplijn** met de Instagram Graph API (Content Publishing) | GitHub Actions publiceert alleen goedgekeurde items | Volledig automatisch, alles in de repository | Professioneel Instagram-account, Meta-app, toegangstoken en openbare beeldhosting nodig |

**Advies:** optie 1 in fase 1 en 2 (leren wat werkt), optie 3 in fase 3.

### Wat optie 3 vraagt (ter info, nog niets doen)
- Een **professioneel Instagram-account** (Business of Creator) en een **Meta-app** met de rechten voor publiceren en insights.
- Een **toegangstoken** als geheim in GitHub Actions (niet in de repository, niet in de chat, niet in de omgeving van de Social Media Manager). Tokens verlopen; vernieuwen moet in het ontwerp.
- **Beeldhosting op een openbare URL:** de API haalt beelden op van een URL. Afbeeldingen als JPEG. Opties: een aparte openbare bucket (bijv. Cloudflare R2 of S3). Niet de Supabase-database van de app.
- **Carrousels** en **Reels** worden ondersteund, met een maximum aantal items per carrousel en een dagelijkse publicatielimiet: bij de bouw controleren.

## 4. Veiligheid en goedkeuring (ontwerpregels)

1. **Niets zonder goedkeuring:** de publisher publiceert alleen items met `status: "approved"` en `approvedBy`. `validate.mjs` controleert dit al.
2. **Noodstop:** een variabele `PUBLISHING_ENABLED=false` zet alle publicatie direct uit.
3. **Geen geheimen in de repository** en geen geheimen bij de Social Media Manager. De publisher draait in GitHub Actions met geheimen die alleen jij beheert.
4. **Geen persoonlijke gegevens:** analytics bewaart alleen cijfers per post. Reacties en namen van volgers worden niet opgeslagen.
5. **Herleidbaar:** elke publicatie schrijft het Instagram-media-id en de tijd terug naar `content/`.
6. **Regels in `CLAUDE.md`:** de huidige afspraken verbieden de Social Media Manager om social-media-API's aan te roepen. Dat blijft zo: de publisher draait in GitHub Actions na jouw goedkeuring. Wil je dat anders, dan moet `CLAUDE.md` (door de app-sessie, op jouw verzoek) worden aangepast.

## 5. Stappenplan

| Fase | Bouw ik | Heb ik van jou nodig |
|------|---------|----------------------|
| **1** | Weekbatch-commando (`render.mjs` per week), review-pagina, JPEG-export, checklist voor handmatig plaatsen | Akkoord op strategie en accountnaam; jij maakt het account aan |
| **2** | Planner (automatisch weekplan uit de bibliotheek), echte Reel-animaties, Stories met pollsticker-instructies | Feedback op de eerste weken |
| **3** | Publisher en insights in GitHub Actions, weekrapport | Meta-app, token als GitHub-geheim, keuze voor beeldhosting, akkoord op aanpassing `CLAUDE.md` |
| **4** | Lanceringscampagne app, link in bio | Downloadlink in `src/config/links.ts` (app-sessie) |

## 6. Beslissingen voor jou

1. Akkoord met handmatig plaatsen in fase 1–2 en de eigen pijplijn in fase 3?
2. Captions later via de Claude API, of liever altijd door mij als sessie geschreven?
3. Mag de generator content in andere talen maken (de bibliotheek heeft 8 talen), of blijft Instagram alleen Engels?
