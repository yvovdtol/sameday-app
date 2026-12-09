# Actuele appfunctionaliteiten

> Gedeeld document. De app-sessie werkt dit bij zodra een functie verandert (zie `CLAUDE.md`). Stand: 9 december 2026.
>
> **Status:**
> - ✅ = beschikbaar in de preview-app (Expo Go)
> - 🟡 = deels / alleen voorbereid
> - ⛔ = nog niet gebouwd
>
> **Controle:** "Niet gecontroleerd" betekent: nog niet technisch of juridisch gecontroleerd voor publicatie.
>
> De app is **nog niet gepubliceerd** in de App Store of Google Play. Er is alleen een interne preview via Expo Go.

## Basis

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Platforms | ✅ | iOS en Android (React Native + Expo SDK 58), en een webversie voor ontwikkeling |
| Talen | ✅ | 8 talen (nl, en, de, fr, es, it, pt, tr), inclusief alle vragen en vervolgvragen; enkelvoud en meervoud kloppen per taal |
| Landen en feestdagen | ✅ | 33 landen, 21 feestdagen; het gezin kiest zelf zijn tradities (nooit afgeleid uit het land) |
| Voorbeeldgezin | ✅ | Fictief gezin om de app te verkennen |
| Opslag | ✅ | Lokaal op het toestel. Cloudopslag (Supabase) is voorbereid maar niet actief: ⛔ niet gecontroleerd |
| Toegankelijkheid | ✅ | Respecteert "Beweging verminderen"; rustige overgangen; voldoende contrast voor tekst |

## Vandaag

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vraag van de dag | ✅ | Eén vraag per vraagdag, met een eenvoudiger formulering voor jonge kinderen |
| Andere vraag | ✅ | Subtiele optie om een andere vraag te kiezen, zolang het gesprek nog niet begonnen is |
| Spreekvolgorde | ✅ | Elke vraagdag begint iemand anders; volgorde opnieuw schudden kan |
| Niet aan tafel | ✅ | Gezinsleden kun je voor die avond overslaan |
| Antwoorden invullen | ✅ | Rustige stap-voor-stap invoer; tussendoor bewaard |
| Praat nog even verder | ✅ | 2–3 vervolgvragen per vraag, afgestemd op leeftijd, niet opgeslagen en niet verplicht |
| Hoogtepunten van vandaag | ✅ | Los van de vraag, vrijwillig, één per gezinslid per dag |
| Begroeting | ✅ | Hangt af van het tijdstip; het aantal gedeelde momenten staat onderaan |
| Feestdagvragen | ✅ | Een passende vraag rond feestdagen die het gezin viert |
| Bijzondere dagen (verjaardag, vakantie, jubileum, eigen dag) | 🟡 | Vragen en logica klaar; het scherm om dagen toe te voegen volgt |
| Vraagdagen | ✅ | Kies de weekdagen; snelkeuzes elke dag / doordeweeks / 3× per week / weekend |
| Herinneringsmeldingen | ⛔ | Tijd zichtbaar in instellingen, meldingen nog niet gebouwd |

## Vragen

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vragenbibliotheek | ✅ | 101 vragen in 16 categorieën (`docs/VRAGENBIBLIOTHEEK.md`) |
| Categorieën aan/uit | ✅ | Elke categorie heeft een beschrijving, voorbeelden en een schakelaar |
| Terugkerende vragen | ✅ | Na een jaar komt een vraag terug. De keuze "na een half jaar" zit in de logica, maar staat nog niet in de instellingen (🟡) |
| Oude antwoorden pas na afloop | 🟡 | De app verbergt de oude antwoorden tijdens het gesprek; de rustige onthulling "Een beetje ouder." volgt |
| Duimpjes op vragen | ✅ | Optioneel en wijzigbaar. Ze sturen de vraagkeuze een beetje bij, zonder categorieën uit te zetten |
| Anonieme vraagstatistiek | 🟡 | Alleen totalen per vraag, uit te zetten; wordt pas verstuurd als de cloud actief is. ⛔ niet juridisch gecontroleerd |

## Herinneringen en Mijn gezin

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Herinneringen | ✅ | Per dag de antwoorden en hoogtepunten; filter op gezinslid; "Op deze dag" |
| Toen en nu | ✅ | Antwoorden van vorig jaar naast die van nu |
| Zoeken, filters, favorieten, antwoorden bewerken | ⛔ | Fase 2 |
| Mijn gezin | ✅ | Gezinsleden, "samen sinds", gedeelde momenten, antwoorden, hoogtepunten, favorieten, terugkerende vragen |
| Mijlpalen | ✅ | Rustig gevierd (eerste moment, 10/25/50/100 momenten, half jaar, jaar, ...); geen streaks of punten |
| Jullie jaar in woorden | ⛔ | Scherm bestaat als lege pagina; volgt in fase 2 |
| Persoonlijke tekens (avatars) | ✅ | 50 eigen pictogrammen in 5 groepen plus "eigen letter", in 6 kleuren |

## Delen

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vraag delen als tekst | ✅ | Via het deelmenu van iOS/Android. Alleen de vraag en een uitnodiging, nooit antwoorden of namen |
| Vraag delen als kaart (9:16) | ✅ | Kaart in de huisstijl voor Stories/status. Nog niet op een echt toestel getest |
| Downloadlink in gedeelde berichten | ⛔ | Leeg tot de app gepubliceerd is (`src/config/links.ts`) |

## Account, privacy en publicatie

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Account voor ouders, één gezinsaccount, sync, herstel op nieuwe telefoon | ⛔ | Fase 3; database-opzet met Row Level Security voorbereid (niet gecontroleerd) |
| Export, account en gegevens verwijderen | ⛔ | Fase 3 |
| Privacyverklaring en voorwaarden | ⛔ | Fase 3, concept, juridische controle nodig |
| Publicatie in App Store / Google Play | ⛔ | Fase 4 |
