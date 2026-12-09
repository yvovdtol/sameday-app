# Toekomstige ontwikkelingen

> Gedeeld document. Alles hieronder is **nog niet beschikbaar**: presenteer het nergens als bestaande functie. De app-sessie werkt dit bij.

## Fase 3: Techniek (nog open)
- **Account en cloud:**
  - een account voor ouders, één gezinsaccount met meerdere profielen;
  - cloudopslag (Supabase, met Row Level Security), synchronisatie, offline werken en herstel op een nieuwe telefoon;
  - lokale herinneringen veilig overzetten (de logica is voorbereid en getest, maar nog niet gekoppeld).
- **Account verwijderen** met bevestiging, zodra er een account is.
- **Juridisch:** de conceptteksten voor privacy en voorwaarden laten controleren.

## Fase 4: Bèta en publicatie
- **Bèta met echte testgezinnen** via TestFlight (iOS) en interne tests in Google Play: eerst een app-build (`eas build --profile preview`), zie `docs/TESTPLAN.md` → "Bèta".
- Testen op verschillende toestellen, schermformaten en talen.
- Publicatie in de App Store en Google Play, alleen met toestemming van de eigenaar. Pas daarna komt er een echte downloadlink.

## Versie 1.1 / 1.2: Bijzondere momenten
Pas bouwen als de kern stabiel is en de bèta loopt. Voor alles geldt:
- alles is optioneel;
- een animatie hoogstens één keer per bijzondere dag, kort en rustig;
- "Beweging verminderen" wordt gerespecteerd;
- er worden geen extra persoonsgegevens verzameld;
- de app blijft eenvoudig.

Gepland:
- **Feestdagthema's:**
  - optionele, tijdelijke accenten in de huisstijl, zoals kerstkleuren en een kleine illustratie, rond feestdagen die het gezin zelf heeft gekozen (land en tradities);
  - uit te zetten in Instellingen.
- **Verjaardagen:**
  - naast de leeftijd optioneel dag en maand per gezinslid (de basis bestaat al via Bijzondere dagen, zonder geboortejaar);
  - op de dag zelf een persoonlijke felicitatie, een korte confetti-animatie en een verjaardagsvraag die elk jaar terugkomt, zodat de antwoorden te vergelijken zijn.
- **Nieuwjaar (1 januari):**
  - een korte, optionele vuurwerk-animatie bij de eerste keer openen;
  - goede voornemens per gezinslid, en eventueel gezamenlijke gezinsdoelen.
- **Kwartaalterugblik:** elk kwartaal een optionele terugblik op de voornemens, met hoe het gaat en de voortgang. Bewaard als herinnering.
- **Jaarafsluiting (31 december):** een optionele terugblik op bijzondere antwoorden, hoogtepunten en voornemens, voortbouwend op "Jullie jaar in woorden".

## Later
- **Social Media Manager:** een aparte contentgenerator in `social-media/`, gebouwd door een tweede Claude-sessie (zie `CLAUDE.md`).
- **Fotoalbum:** een digitaal of gedrukt album van het jaar om te bestellen. De gegevensstructuur staat klaar (`src/domain/yearReview.ts`, versie 1); de verkoop is niet gebouwd.
