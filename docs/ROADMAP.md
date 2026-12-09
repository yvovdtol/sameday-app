# Toekomstige ontwikkelingen

> Gedeeld document. Alles hieronder is **nog niet beschikbaar**: presenteer het nergens als bestaande functie. De app-sessie werkt dit bij.

## Fase 3: Techniek
- **Instellingen:** herinneringsmeldingen (tijd, weekdagen, uit te zetten), inklapbare secties en een jaarlijkse vriendelijke leeftijdscheck.
- **Avatars:** meer persoonlijke tekens. Een uitbreiding van de pictogrammenset is in voorbereiding: eten, extra dieren, speelgoed, en pictogrammen voor bijzondere dagen en instellingen.
- **Bijzondere dagen:** scherm om verjaardagen, vakanties, jubilea en eigen dagen toe te voegen.
- **Gezinsleden:** verwijderde leden worden gearchiveerd en kunnen terug.
- **Account en cloud:**
  - een account voor ouders, één gezinsaccount met meerdere profielen;
  - cloudopslag (Supabase, met Row Level Security), synchronisatie, offline werken en herstel op een nieuwe telefoon;
  - lokale herinneringen veilig overzetten.
- **Gegevens:** export, en account en gegevens verwijderen met bevestiging.
- **Juridisch:** een privacyverklaring en voorwaarden, als concept gemarkeerd tot ze juridisch zijn gecontroleerd.

## Fase 4: Testen en publiceren
- Testen op verschillende toestellen, schermformaten en talen.
- Publicatie in de App Store en Google Play. Pas daarna komt er een echte downloadlink.

## Later
- **Social Media Manager:** een aparte contentgenerator in `social-media/`, gebouwd door een tweede Claude-sessie (zie `CLAUDE.md`).
- **Fotoalbum:** een digitaal of gedrukt album van het jaar om te bestellen. De gegevensstructuur staat klaar (`src/domain/yearReview.ts`, versie 1); de verkoop is niet gebouwd.
