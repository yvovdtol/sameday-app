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
| `logo/svg/<variant>.svg` | Het logo in alle varianten, schaalbaar (zie **Logo**) |
| `logo/png/<variant>.png` | Dezelfde varianten als PNG in hoge resolutie (3000 px breed; beeldmerk 2048 px) |
| `logo/manifest.json` | Lijst van alle logovarianten met hun gebruik en PNG-formaten |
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

Het goedgekeurde logo: vier gezinsleden rond een ronde tafel, met een hart in het midden als symbool voor verbinding. Daaronder het woordmerk **SameDay** met een terracotta stip, en de slogan.

- **Bron:** `src/components/Logo.tsx` tekent het logo uit exacte geometrie. De letters zijn omgezet naar paden (`src/components/logo/outlines.ts`), dus het logo ziet er overal hetzelfde uit, ook zonder lettertypen.
- **Bestanden:** gebruik altijd een bestand uit `logo/svg/` of `logo/png/`. Zet het woordmerk nooit zelf opnieuw in een lettertype.

### Varianten

Bestandsnaam: `sameday-<vorm>-<kleur>.svg` (en `.png`).

| Vorm | Wanneer |
|------|---------|
| `full` | Volledig logo: beeldmerk, merknaam en slogan. Eerste keus voor posters, profielpagina's en eindschermen. |
| `name` | Beeldmerk met merknaam, zonder slogan. Als de slogan al elders staat of te klein zou worden. |
| `horizontal` | Beeldmerk naast de merknaam. Voor smalle, brede plekken zoals een kop of een banner. |
| `mark` | Los beeldmerk. Als de naam al in beeld is, of op heel kleine formaten. |

| Kleur | Wanneer |
|-------|---------|
| `on-light` | Kleur, transparante achtergrond, voor lichte ondergronden. **Standaard.** |
| `on-light-bg` | Kleur op crème `#F6EFE4`, met vrije ruimte. |
| `on-dark` | Kleur, transparant, voor donkere ondergronden. |
| `on-dark-bg` | Kleur op donker olijf `#2F3427`, met vrije ruimte. |
| `mono-dark` | Eén kleur inkt `#2C2622`, transparant. Voor drukwerk in één kleur of drukke lichte foto's. |
| `mono-light` | Eén kleur crème `#FFFBF5`, transparant. Voor donkere foto's en donkere ondergronden. |

Losse bestanden:

| Bestand | Gebruik |
|---------|---------|
| `app-icon-ios` | App-icoon iOS, 1024×1024, zonder transparantie. iOS rondt de hoeken zelf af. |
| `app-icon-android-foreground`, `-background`, `-monochrome` | Android adaptive icon (1024×1024). Het beeldmerk valt binnen de veilige zone; de monochrome laag is voor thema-iconen (Android 13+). |
| `splash-icon` | Opstartscherm, op crème `#F6EFE4`. |
| `favicon` | Favicon van de webversie (48 px; 192 px in `png/`). |
| `instagram-profile-light`, `instagram-profile-dark` | Instagram-profielfoto, 1080×1080. Instagram snijdt hem rond bij; het beeldmerk past binnen de cirkel. |

De app-iconen staan ook in `assets/` en worden daar door de app gebruikt.

### Kleuren van het logo

Vlakke kleuren, geen verlopen. De olijftinten liggen naast de saliegroene `sage` van de app; de stip is altijd de terracotta van de app.

| Onderdeel | Op licht | Op donker |
|-----------|----------|-----------|
| Gezinsleden (hoofden en armen) | `#5D6A4C` | `#C6CEAE` |
| Tafel en bogen | `#A3AD88` | `#8C9872` |
| Hart | `#FBEEDD` | `#FBEEDD` |
| Woordmerk "SameDay" | `#434C36` | `#F6EFE4` |
| Stip | `#C47A5A` (terracotta) | `#C47A5A` (terracotta) |
| Slogan | `#626B51` | `#CDD3BA` |
| Ondergrond | `#F6EFE4` (crème) | `#2F3427` (donker olijf) |

- **Contrast op crème:** woordmerk 7,9:1, slogan 4,9:1, gezinsleden 5,1:1.
- **Contrast op donker olijf:** woordmerk 11,2:1, slogan 8,3:1.
- **Monochroom:** alles in één kleur. Het hart is dan uitgespaard (doorzichtig), ook de stip krijgt dezelfde kleur.
- In code: `logoColors` in `src/theme/tokens.ts`, en `tokens.json` → `logo`.

### Typografie van het logo

- **Woordmerk:** Fraunces Bold 700, spatiëring −1,8%, omgezet naar paden. De stip heeft een doorsnede van ongeveer een derde van de hoofdletterhoogte en rust op de basislijn, net na de y.
- **Slogan:** *Same table. Same question. A little older.* In Inter Medium 500, precies zo breed als "SameDay." erboven. Altijd in het Engels, altijd met deze interpunctie.
- **Losse slogan in de huisstijl** (buiten het logo, bijvoorbeeld op een deelkaart): Fraunces Italic 400.

### Regels

- **Vrije ruimte:** houd rondom het logo minstens de doorsnede van één hoofd vrij (18% van de breedte van het beeldmerk). Daar staat geen tekst, rand of ander beeld.
- **Minimale grootte:**
  - beeldmerk 24 px;
  - logo met naam 120 px breed;
  - logo met slogan 200 px breed (kleiner: gebruik `name`).
- **Achtergrond:** gebruik op crème, wit en lichte foto's de `on-light`-variant. Gebruik op donkere vlakken en foto's `on-dark` of `mono-light`. Zorg dat de achtergrond rustig is achter het logo.
- **Niet doen:**
  - niet uitrekken, schuin zetten, draaien of spiegelen;
  - geen andere kleuren, verlopen, schaduwen, gloed, rand of 3D;
  - de onderdelen niet verplaatsen of los van elkaar schalen;
  - de stip niet weglaten of een andere kleur geven (behalve in monochroom);
  - het woordmerk niet opnieuw zetten in een ander lettertype;
  - geen emoji of andere illustraties in of tegen het logo;
  - het hart en de gezinsleden niet vervangen door pictogrammen.
- **In de app:** het logo staat op het welkomstscherm, linksboven op de deelkaart en klein onder aan Instellingen, met de slogan. Nergens anders, zodat de app rustig blijft.

### Opnieuw maken

```bash
npm run brand:build   # alle SVG's en manifest.json
npm run brand:png     # alle PNG's en de app-iconen in assets/ (Chromium)
npm run brand:check   # controleert ook of de PNG's bij de SVG's horen
```

## Deelkaart (basis voor Stories en posts)

Zo ziet de deelkaart in de app eruit (`src/components/share/ShareCard.tsx`):

- **Formaat:** 9:16, 1080×1920 px. Ontworpen op 360×640 logische pixels.
- **Ondergrond:** crème `#F6EFE4`, met de doodle `SunCorner` rechtsboven.
- **Kop:** beeldmerk (44) met het woordmerk "SameDay." (26), linksboven. Witruimte 32 opzij, 40 boven en 36 onder.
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
