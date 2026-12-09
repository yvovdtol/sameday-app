# SameDay Social Media Manager

Deze map is van de **Social Media Manager**: de contentgenerator en het Instagram-werk van SameDay, volledig in de huisstijl van de app. Werkafspraken: `../CLAUDE.md` en `./CLAUDE.md`.

> **Status (9 december 2026):** fase 0 klaar, met het goedgekeurde logo. Strategie, 12 posts, 3 Reels, profielpreview en generator staan klaar **ter beoordeling**. Er is niets gepubliceerd of ingepland.

## Snel bekijken

| Wat | Waar |
|-----|------|
| **Interactieve preview van alles** | `preview/index.html` (in de repository), of één bestand met alles erin: `node social-media/generator/preview.mjs --embed` → `preview/sameday-preview.html` |
| Instagram-strategie | `strategie/INSTAGRAM-STRATEGIE.md` |
| Voorstel automatisering + stappenplan Meta | `strategie/AUTOMATISERING.md` |
| Profielpreview | `preview/profile.png` (of open `preview/profile.html` in een browser) |
| Profielfoto (officieel logo) | `../brand/logo/png/instagram-profile-light.png` |
| 12 posts (beelden, caption, alt-tekst) | `output/posts/P01` … `P12` |
| Stories (9:16) | `output/stories/` |
| 3 Reels (storyboard + stille mp4-preview) | `output/reels/R1` … `R3`, uitleg in `content/REELS.md` |
| Lanceringsplanning (15 vaste dagen) | `content/schedule.json` |
| Contentkalender 30 dagen | `content/calendar.json`; automatische concepten in `content/planned.json` en `output/planned/` |

## Werken met de generator

```bash
bash social-media/werksessie.sh                  # begin van elke sessie: branch, huisstijl, wijzigingen, validatie
node social-media/generator/validate.mjs         # alleen controleren
node social-media/generator/planner.mjs          # kalender aanvullen tot 30 dagen met automatische concepten
node social-media/generator/render.mjs all       # alles renderen (posts, stories, reels, planned, profile)
node social-media/generator/preview.mjs          # previewpagina (gelinkt); --embed voor één los bestand
node social-media/generator/render.mjs posts --only P03,P05
```

- **Eenmalig nodig:** de lettertypen in `node_modules/@expo-google-fonts/` (`npm ci` in de hoofdmap), Playwright met Chromium, en ffmpeg voor de mp4-preview. In de cloudomgeving staan Playwright en ffmpeg al klaar.
- **Nieuwe post:** voeg een item toe aan `content/posts.json` met een `questionId` uit `docs/content/questions.json` en een of meer slides. Slidetypes: `question`, `dilemma`, `statement`, `slogan`, `cover`, `listItem`, `step`, `end`, `young`, `followups`, `manifest`.
- **Status:** `auto-concept` (planner) / `concept` → `approved` (met `approvedBy`) → `published`. Alleen de eigenaar keurt goed.

## Mappen

| Map | Inhoud |
|-----|--------|
| `strategie/` | Strategie en automatiseringsvoorstel |
| `content/` | Posts, Reels, planning (bron voor de generator) |
| `generator/` | `brand.mjs` (leest de Brand Kit), `templates.mjs`, `render.mjs`, `validate.mjs`, `profile.mjs`, `planner.mjs`, `preview.mjs` |
| `output/` | Gegenereerde beelden, niet met de hand aanpassen |
| `preview/` | Profielpreview |
| `verzoeken/` | Vragen en wensen aan de app-sessie |

## Regels in het kort

- Alleen de Brand Kit (`../brand/`): geen emoji, iconenbibliotheken, stockbeeld, eigen kleuren, gradients of 3D.
- Vragen letterlijk uit `../docs/content/questions.json`; alleen ✅-functies uit `../docs/APP-FUNCTIONALITEITEN.md`.
- Geen namen, antwoorden of andere gezinsgegevens; geen downloadlinks zolang de app niet gepubliceerd is; geen privacyclaims.
- Niets publiceren, plannen of versturen zonder uitdrukkelijke toestemming van de eigenaar.
