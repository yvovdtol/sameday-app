# SameDay Social Media Manager

Deze map is van de **Social Media Manager**: een contentgenerator die SameDay-content maakt voor sociale media, volledig in de huisstijl van de app. Een aparte Claude Code-sessie bouwt en beheert de generator, op branch `social-media`. De werkafspraken staan in `../CLAUDE.md` en `./CLAUDE.md`.

> **Status:** nog niet gebouwd. Deze map bevat alleen de voorbereiding.

## Wat de generator straks doet (startopdracht voor de tweede sessie)

1. **Content op basis van echte SameDay-vragen** uit `../docs/content/questions.json`, in alle 8 talen:
   - "Vraag van de week" voor aan tafel;
   - carrousels per categorie;
   - Stories met een vraag;
   - korte teksten met een vervolgvraag.
2. **Beeld uitsluitend uit de Brand Kit** (`../brand/`):
   - tokens, lettertypen, pictogrammen, doodles en logo;
   - de deelkaart van de app (9:16, zie `../brand/README.md`) als basis;
   - daarnaast vierkante (1:1) en staande (4:5) feedposts.
3. **Teksten in de toon van `../docs/MERKSTRATEGIE.md`:** warm, eenvoudig, uitnodigend, zonder claims. Met bijschrift en hashtag-voorstellen per taal.
4. **Een contentkalender** die rekening houdt met de feestdagen uit `questions.json` → `holidays`, zonder een geloof te veronderstellen.
5. **Alleen lokaal:** de output komt in deze map, ter beoordeling door de eigenaar. Er wordt **niets automatisch gepubliceerd**.

Keuzes zoals programmeertaal, renderer (bijvoorbeeld HTML naar PNG met de geïnstalleerde Playwright/Chromium) en mapindeling maakt de tweede sessie, binnen deze map.

## Wat je mag gebruiken

| Bron | Gebruik |
|------|---------|
| `../brand/tokens.json`, `../brand/tokens.css` | Kleuren, lettertypen (paden naar de fontbestanden), tekststijlen, maten |
| `../brand/icons/`, `../brand/doodles/`, `../brand/logo/` | Alle beeldelementen |
| `../docs/content/questions.json` | Vragen, vervolgvragen, categorieën en feestdagen in 8 talen |
| `../docs/MERKSTRATEGIE.md` | Toon, waarden, wat SameDay níet is |
| `../docs/APP-FUNCTIONALITEITEN.md` | Welke functies je mag noemen (alleen ✅) |
| `../docs/WIJZIGINGEN.md` | Wat er recent is veranderd |

## Wat nooit mag

- **Persoonlijke gegevens:** geen namen, antwoorden, leeftijden, hoogtepunten of andere gezinsgegevens. Ook niet die van het fictieve voorbeeldgezin in de app.
- **Geheimen en accounts:**
  - geen geheimen, tokens of sleutels;
  - geen verbinding met Supabase, Expo/EAS of andere accounts van SameDay;
  - geen plaatsing op sociale media zonder uitdrukkelijke toestemming van de eigenaar.
- **Andere stijlen:** geen emoji, iconenbibliotheken, stockfoto's of illustraties, gradients of eigen kleuren en lettertypen.
- **Links en claims:**
  - geen downloadlinks zolang de app niet gepubliceerd is;
  - geen beweringen over functies die nog in `../docs/ROADMAP.md` staan;
  - geen onbewezen privacy- of veiligheidsclaims.
- **Andere mappen:** wijzig niets buiten `social-media/`. Wensen voor de app of de huisstijl gaan naar `verzoeken/`.

## Huisstijl actueel houden

```bash
bash social-media/sync-brand.sh   # voegt de app-branch samen; daarna docs/WIJZIGINGEN.md lezen
```
