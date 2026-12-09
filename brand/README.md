# SameDay Brand Kit

De exacte huisstijl van de SameDay-app, rechtstreeks gegenereerd uit de broncode van de app.

- **Bekijk alles in één oogopslag:** open `brand/overview.html` in een browser (vanuit de repository, zodat de lettertypen laden).
- **Alleen de app-sessie wijzigt de huisstijl**, in de app zelf. Daarna draait ze `npm run brand:build`.
- Dit README is handgeschreven. Alle andere bestanden in `brand/` zijn gegenereerd: pas ze niet met de hand aan.

## Inhoud

| Pad | Wat |
|-----|-----|
| `tokens.json` | Alle design tokens: kleuren, kleurvlekken van pictogrammen, spacing, radii, schaduwen, lettertypen (met pad naar het fontbestand), tekststijlen, pictogramregels, deelkaartformaat |
| `tokens.css` | Dezelfde tokens als CSS-variabelen (`--sd-color-terracotta`, ...) plus `@font-face`-regels, handig voor HTML-sjablonen |
| `icons/line/<naam>.svg` | Elk pictogram als losse lijn (inktkleur), voor interface-gebruik |
| `icons/duo/<naam>.svg` | Elk pictogram met kleurvlek, voor illustratief gebruik |
| `icons/index.json` | Lijst van alle pictogrammen: naam, groep, kleur en of het ook een avatar is |
| `doodles/<Naam>.svg` | Decoratieve doodles; `TableScene` is de merkillustratie |
| `logo/sameday-mark.svg` | Het beeldmerk (ronde tafel met vijf stoelen en een zonsondergangboog) |
| `logo/*.png` | App-icoon, splash-icoon en Android-iconlagen (kopieën uit `assets/`) |
| `manifest.json` | Aantallen en bronbestanden |
| `../docs/content/questions.json` | Alle vragen, vervolgvragen, categorieën en feestdagen in 8 talen |

## Kleuren

- **Ondergrond:** crème `background #F6EFE4`. Kaarten in `surface #FFFBF5`.
- **Tekst:**
  - `ink #2C2622` voor gewone tekst;
  - `inkSoft #5B514A` voor ondersteunende tekst;
  - `inkMuted #74695F` voor bijschriften (minstens 4,5:1 contrast op crème);
  - `inkFaint #9A8E82` alleen voor rustige details.
- **Accenten:** terracotta (merkkleur), oker, salie, hemelsblauw, roze en pruim. Elk accent heeft een `…Soft`-variant voor vlakken.
- **Verhouding:** gebruik vooral crème en inkt, en accenten spaarzaam. Geen gradients, geen neon, geen 3D.

## Lettertypen

- **Fraunces:**
  - Medium 500 voor titels en vragen;
  - SemiBold 600 voor grote cijfers;
  - Italic 400 voor citaten en de slogan.
- **Inter:**
  - Regular 400 voor gewone tekst;
  - Medium 500 voor labels;
  - SemiBold 600 voor overlines in HOOFDLETTERS met spatiëring 1,4.
- **Fontbestanden:** de exacte bestanden staan in `tokens.json` → `fonts` (na `npm install` in `node_modules/@expo-google-fonts/`). Beide lettertypen vallen onder de SIL Open Font License en staan ook op Google Fonts.
- **Maten en regelhoogtes:** staan per tekststijl in `tokens.json` → `typography`.

## Pictogrammen en doodles

- **Raster en lijn:**
  - 24×24-raster;
  - één lijndikte (1,6) met ronde uiteinden, in inktkleur;
  - lijnen buigen heel licht en cirkels zijn net niet rond: een handgetekend gevoel.
- **Kleur:** de `duo`-variant heeft één vlakke kleurvlek uit het palet, iets verschoven gedrukt (0,7 / 0,8).
- **Formaat:** schaal alleen in zijn geheel. Pas de lijndikte niet los aan en kleur geen losse delen in.
- **Combineren:** combineer niet met emoji, iconenbibliotheken of andere illustratiestijlen.
- **Ontbreekt er een pictogram?** De Social Media Manager vraagt het aan via `social-media/verzoeken/`. De app-sessie tekent het in dezelfde stijl.

## Logo

- **Beeldmerk:** `logo/sameday-mark.svg`. Laat minstens 1/4 van de breedte vrije ruimte eromheen. Niet vervormen, draaien of herkleuren.
- **Woordmerk:** "SameDay" in Fraunces Medium 500, in inkt (of crème op een donkere ondergrond). Het staat naast of onder het beeldmerk.
- **Slogan:** *Same table. Same question. A little older.* In Fraunces Italic, altijd in het Engels.

## Deelkaart (basis voor Stories en posts)

Zo ziet de deelkaart in de app eruit (`src/components/share/ShareCard.tsx`):

- **Formaat:** 9:16, 1080×1920 px. Ontworpen op 360×640 logische pixels.
- **Ondergrond:** crème `#F6EFE4`, met de doodle `SunCorner` rechtsboven.
- **Kop:** beeldmerk (44) met "SameDay" in Fraunces 24, linksboven. Witruimte 32 opzij, 40 boven en 36 onder.
- **Midden:**
  - overline in terracotta, bijvoorbeeld "EEN VRAAG VOOR AAN TAFEL";
  - de vraag in Fraunces Medium, 34 (26–30 bij lange vragen), regelhoogte 1,22;
  - daaronder de terracotta golflijn (`Squiggle`).
- **Onder:**
  - `TableScene`;
  - de slogan in Fraunces Italic 15;
  - `HeartTrail`;
  - een uitnodiging in Inter 13;
  - een downloadlink, alleen als die is ingesteld.
- **Inhoud:** alleen de vraag. Nooit antwoorden, namen, leeftijden of andere gezinsgegevens.
