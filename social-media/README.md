# SameDay Social Media Manager

Deze map is van de **Social Media Manager**: de contentgenerator en het Instagram-werk van SameDay, volledig in de huisstijl van de app. Werkafspraken: `../CLAUDE.md` en `./CLAUDE.md`.

> **Status (9 december 2026):** fase 1–3 gebouwd: templates, variatie, geanimeerde Reels, planner, wachtrij, beheerpagina, publisher, statistieken en workflows. **Er is niets gepubliceerd**; publiceren staat uit. Volgende stap: de instellingen in `strategie/AUTOMATISERING.md` §9 (eigenaar).

## Snel bekijken

| Wat | Waar |
|-----|------|
| **Beheerpagina** (beoordelen, goedkeuren, kalender, posts, Stories, Reels, statistieken) | `preview/index.html`, of één los bestand: `node social-media/generator/preview.mjs --embed` |
| Strategie | `strategie/INSTAGRAM-STRATEGIE.md` |
| Automatisering, kosten, API, stappenplan | `strategie/AUTOMATISERING.md` |
| Status per item | `content/queue.json` |
| Kalender (35 dagen) | `content/calendar.json` |
| Weekrapporten | `rapporten/` (zodra de koppeling actief is) |

## Werken met de generator

Zie de tabel *Werkwijze* in `CLAUDE.md`. Kort:

```bash
bash social-media/werksessie.sh                     # begin van elke sessie
node social-media/generator/planner.mjs             # kalender bijwerken
node social-media/generator/render.mjs all --missing
node social-media/generator/preview.mjs
node --test 'social-media/tests/*.test.mjs'
```

## Mappen

| Map | Inhoud |
|-----|--------|
| `strategie/` | Strategie en automatisering |
| `content/` | Uitgewerkte posts en Reels, voorraad (`bank.json`), momenten, planning, wachtrij, geschiedenis, statistieken |
| `generator/` | `brand`, `templates`, `designs` (22 templates), `variety`, `reelfx`, `planner`, `queue`, `render`, `validate`, `preview`, `publish`, `insights` |
| `output/` | Gegenereerde beelden en video's; niet met de hand aanpassen |
| `preview/` | Beheerpagina en profielpreview |
| `tests/` | Tests voor publiceren en wachtrij (zonder netwerk) |
| `verzoeken/` | Vragen en wensen aan de app-sessie |
| `../.github/workflows/social-*.yml` | Workflows: genereren, beoordelen, publiceren, token en statistieken |

## Regels in het kort

- Alleen de Brand Kit (`../brand/`): geen emoji, iconenbibliotheken, stockbeeld, eigen kleuren, gradients of 3D.
- Vragen letterlijk uit `../docs/content/questions.json`; alleen ✅-functies uit `../docs/APP-FUNCTIONALITEITEN.md`.
- Geen namen, antwoorden of andere gezinsgegevens; geen downloadlinks zolang de app niet gepubliceerd is; geen privacyclaims.
- Niets publiceren, plannen of versturen zonder uitdrukkelijke toestemming van de eigenaar.
