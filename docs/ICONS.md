# SameDay-pictogrammen en doodles

SameDay heeft een eigen pictogrammenset: **181 pictogrammen** en **9 doodles**, allemaal als herbruikbare SVG-componenten (`react-native-svg`). We gebruiken geen emoji en geen externe iconenbibliotheek. Alle pictogrammen en doodles staan ook als losse SVG-bestanden in de Brand Kit (`brand/`, zie `brand/README.md`); draai na een wijziging `npm run brand:build`.

## Persoonlijke tekens (avatars)

50 pictogrammen zijn ook beschikbaar als persoonlijk teken voor gezinsleden, in vijf groepen: dieren, natuur en bloemen, lucht en sterren, sport en spel, symbolen (`src/components/avatars/library.ts`). Daarnaast kan iemand kiezen voor alleen de eerste letter (in Fraunces). Het teken staat in een zachte cirkel in een van de zes paletkleuren; de gebruiker kiest de kleur, anders geldt de kleur van het pictogram zelf. `<Avatar member={m} />` tekent het teken overal op dezelfde manier.

## Stijlregels

| Regel | Uitwerking |
|-------|-----------|
| Raster | 24 × 24 eenheden, inhoud binnen ±3–21 |
| Lijn | één lijndikte (`ICON_STROKE = 1.6`), ronde uiteinden en hoeken, inktkleur `#2C2622` |
| Handgetekend | lijnen buigen heel licht (`line`, `poly`), cirkels zijn nét niet rond (`circle`); deterministisch, dus overal identiek |
| Kleur | één vlakke kleurvlek per pictogram uit het SameDay-palet (terracotta, oker, salie, hemelsblauw, roze, pruim), zacht gemengd met crème |
| Drukwerk-effect | de kleurvlek ligt 0,7 / 0,8 eenheid verschoven onder de lijn, zoals bij een handgedrukte stempel |
| Niet | geen gradients, schaduwen, 3D, felle kleuren of meerdere stijlen door elkaar |
| Gezichten | delen dezelfde hoofdvorm en wangetjes (`FACE`, `CHEEKS`) |

Varianten:
- `line`: één kleur, voor de interface (tabbalk, knoppen, lijsten).
- `duo`: inktlijn met kleurvlek, voor illustratief gebruik (feestdagen, categorieën, lege staten).

## Gebruik

```tsx
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { TableScene, Squiggle } from '@/components/icons/Doodles';

<SameDayIcon name="menorah" size={28} variant="duo" />
<SameDayIcon name="chevronRight" size={18} color={colors.inkFaint} />   // line
<TableScene scale={0.8} />
```

In de interface-componenten (`Button`, `ListRow`, `IconButton`) gebruik je `icon="…"`; die gebruiken dezelfde set.

## Indeling

| Groep | Bestand | Aantal |
|-------|---------|--------|
| Interface | `src/components/icons/glyphs/interface.ts` | 50 |
| Weer en gevoel | `glyphs/moods.ts` | 24 |
| Aan tafel | `glyphs/table.ts` | 18 |
| Natuur en dieren | `glyphs/nature.ts` | 24 |
| Spelen en dagelijks leven | `glyphs/play.ts` | 38 |
| Feestdagen en rituelen | `glyphs/occasions.ts` | 27 |
| Doodles | `src/components/icons/Doodles.tsx` | 9 |

## Een pictogram toevoegen

1. Kies de juiste groep in `src/components/icons/glyphs/`.
2. Teken met de helpers uit `draw.ts` (`line`, `poly`, `circle`, `ellipse`, `rect`, `arc`, `star`, `heart`, `sparkle`, `flame`, `cloud`), zodat lijnen en vormen dezelfde handgetekende kwaliteit krijgen.
3. Geef `s` (lijnen), optioneel `f` (kleurvlek) en `d` (kleine dichte details) en kies één `tone`.
4. Controleer het resultaat in de galerij, in beide varianten, op 16, 24 en 32 px.
