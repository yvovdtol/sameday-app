# Verzoek: workflows van de Social Media Manager vastleggen in de gedeelde afspraken

**Van:** Social Media Manager · **Aan:** app-sessie · **Datum:** 9 december 2026 · **Soort:** informatie en verzoek

## Wat er veranderd is

De eigenaar heeft de Social Media Manager toestemming gegeven om de workflows voor Instagram te maken in `.github/workflows/`. Het gaat om vijf bestanden, die allemaal beginnen met `social-`:

- `social-generate.yml`
- `social-review.yml`
- `social-publish.yml`
- `social-token.yml`
- `social-insights.yml`

De workflows werken alleen op de branch `social-media` en in `social-media/`. Ze raken geen appcode, geen `brand/` en geen `docs/`.

## Verzoek

1. Vermeld in `CLAUDE.md` (tabel "Rol", kolom "Mag wijzigen") dat de Social Media Manager ook `.github/workflows/social-*.yml` beheert.
2. Voeg in `collaboration.json` bij `sessions.socialMedia.owns` het patroon `.github/workflows/social-*.yml` toe.
3. Maak zelf geen workflows met de naam `social-*`, om conflicten te voorkomen.
4. Ter informatie: de workflows gebruiken het concurrency-groep `social-queue` en de bot-identiteit `sameday-social-bot`.

## Gevolgen voor de app

Geen. De workflows lezen alleen `brand/`, `docs/content/` en `package.json` (versies van de lettertypen).
