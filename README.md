# SameDay

*Same table. Same question. A little older.*

SameDay helpt gezinnen om elke avond aan tafel een betekenisvol gesprek te voeren en die herinneringen te bewaren. Na een jaar komt dezelfde vraag terug, en zien jullie hoe de antwoorden zijn veranderd.

Dit is **bouwfase 1**: een interactief prototype voor iOS en Android (React Native + Expo + TypeScript). Het prototype draait volledig op het toestel, met een fictief voorbeeldgezin. De koppeling met Supabase is al voorbereid.


**Documentatie:**
- Merkstrategie: `docs/MERKSTRATEGIE.md`
- Functies: `docs/APP-FUNCTIONALITEITEN.md`
- Toekomstige ontwikkelingen: `docs/ROADMAP.md`
- Vragenbibliotheek: `docs/VRAGENBIBLIOTHEEK.md`
- Brand Kit: `brand/README.md`
- Werkafspraken tussen de app-sessie en de Social Media Manager: `CLAUDE.md`

---

## Snel testen op je telefoon (zonder computer-installatie)

De app is gepubliceerd als **EAS Update** in het Expo-project `@samedayapp/sameday`.

1. Open **Expo Go** op je iPhone en log in met het Expo-account **samedayapp** (rechtsboven, het account-icoon).
2. Scan deze QR-code met de **Camera-app** van je iPhone en tik op de melding *Open in Expo Go*:

<img src="docs/expo-go-qr.png" width="260" alt="QR-code voor SameDay in Expo Go">

Of open deze link op je telefoon:
`exp://u.expo.dev/49adea5d-ef53-46d0-891d-e0cfc229fa3d?runtime-version=exposdk%3A58.0.0&channel-name=preview`

Deze QR-code blijft altijd werken: hij wijst naar het kanaal `preview`, dat steeds de nieuwste gepubliceerde versie toont. Een nieuwe versie publiceren gaat met:
```bash
EXPO_TOKEN=<token> npm run publish:preview
```
Sluit daarna Expo Go helemaal af en open de app opnieuw om de update te laden.

## De app lokaal ontwikkelen met Expo Go

### Wat heb je nodig
- **Node.js 20 of nieuwer** op je computer ([nodejs.org](https://nodejs.org)).
- De app **Expo Go** op je telefoon ([iOS](https://apps.apple.com/app/expo-go/id982107779) / [Android](https://play.google.com/store/apps/details?id=host.exp.exponent)). Het project gebruikt **Expo SDK 58**; zorg dat Expo Go is bijgewerkt naar de nieuwste versie.

### Starten
```bash
git clone https://github.com/yvovdtol/sameday-app.git
cd sameday-app
git checkout ccr-035127c7-43u20f   # zolang deze branch nog niet is samengevoegd
npm install
npx expo start
```

Er verschijnt een QR-code in de terminal.
- **iPhone:** scan de code met de Camera-app; Expo Go opent vanzelf.
- **Android:** open Expo Go en kies *Scan QR code*.

Telefoon en computer moeten op **hetzelfde wifi-netwerk** zitten. Lukt dat niet (bijvoorbeeld door een bedrijfsnetwerk), start dan met een tunnel:
```bash
npx expo start --tunnel
```

Handige toetsen in de terminal: `r` herlaadt de app, `j` opent de debugger, `shift+m` toont meer opties. Wijzigingen in de code zie je direct op je telefoon.

### Zo test je alle schermen
| # | Scherm | Hoe kom je er |
|---|--------|---------------|
| 1 | Welkom | Eerste start van de app (of *Instellingen → Opnieuw beginnen*) |
| 2 | Onboarding: gezin samenstellen | *Stel je gezin samen* |
| 3 | Gezinsleden toevoegen (naam, leeftijd, eigen teken) | Onboarding stap 2 → *Gezinslid toevoegen* |
| 4 | Vandaag: de vraag, en los daarvan de hoogtepunten | Na de onboarding, of via *Bekijk het voorbeeldgezin* |
| 5 | Antwoorden met wisselende spreekvolgorde | Vandaag → *Begin het gesprek* (probeer *Andere volgorde*) |
| 6 | Herinneringen | Tab *Herinneringen* (filter per gezinslid) |
| 7 | Toen en nu, naast elkaar | Vandaag → *Vergelijk antwoorden*, of Herinneringen → *Vergelijk* |
| 8 | Instellingen | Tab *Instellingen*: gezinsleden, uitklapbare vraagcategorieën, taal en land, frequentie, tradities |

**Tip:** met *Bekijk het voorbeeldgezin* laad je de fictieve Familie Jansen (2 ouders, kinderen van 14, 10 en 5 jaar) met herinneringen van de afgelopen weken en van precies een jaar geleden. De vraag van vandaag is daardoor de vraag van vorig jaar, zodat je meteen het vergelijkscherm ziet.

Dingen om te proberen:
- Zet bij *Instellingen → Feestdagen en tradities* bijvoorbeeld **Joods**, **Islamitisch** of **Hindoeïstisch** aan en kijk naar de banner en de vraag op het Vandaag-scherm.
- Wissel de taal naar bijvoorbeeld **Deutsch** of **Türkçe**: interface en vragen veranderen direct, maar bewaarde antwoorden blijven precies zoals ze zijn geschreven (met de melding in welke taal).
- Kies bij *Taal en land → Land* een ander land (met zoekveld): de feestdagen en datumnotatie passen zich aan, los van de taal.
- Tik bij *Vraagcategorieën* op een categorie voor voorbeeldvragen (afgestemd op de jongste aan tafel) en zet categorieën met de schakelaar aan of uit.
- Tik op een gezinslid en kies een eigen teken: 50 pictogrammen in vijf groepen, of alleen de eerste letter, in zes zachte kleuren.
- Kijk in het antwoordscherm hoe de vraag voor **Lieke (5)** eenvoudiger is geformuleerd dan voor de rest.
- Tik tijdens een beurt op **Praat verder** voor twee of drie vervolgvragen die bij de leeftijd passen (bij geschikte vragen; ze worden niet bewaard).
- Wissel met het toetsenbord open van gezinslid: de vraag blijft staan, alleen naam en antwoordveld vervagen rustig.
- Tik op Vandaag op de groene kaart **Hoogtepunten van vandaag** om per gezinslid een mooiste moment op te schrijven, helemaal los van de vraag.
- Zet op je telefoon **Verminder beweging** aan (iOS: Toegankelijkheid → Beweging; Android: Toegankelijkheid → Animaties verwijderen): overgangen worden dan direct.

### Controles voor ontwikkelaars
```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint (eslint-config-expo)
npm run check:i18n  # controleert of alle 8 talen compleet zijn (teksten, vragen, feestdagen, landen)
npx expo-doctor     # controleert afhankelijkheden en configuratie
```

---

## Wat zit erin

- **Leeftijdsbewuste vragen:** elke vraag heeft een minimumleeftijd en waar nodig een eenvoudiger formulering voor kinderen tot ongeveer 7 jaar. Leeftijden groeien automatisch mee, omdat we een geboortedatum opslaan.
- **De vraag centraal, rustig in beweging:** in het antwoordscherm blijven bovenbalk en vraag op hun plek. Alleen wat echt verandert (naam, antwoordveld, fase) vervaagt in ongeveer 350 ms; geen schuif-, vering- of zoomanimaties, geen automatisch scrollen. Er is één antwoordveld voor de hele avond, zodat het toetsenbord open blijft bij het wisselen. *Verminder beweging* op het toestel wordt gerespecteerd.
- **Praat verder:** bij geschikte vragen twee of drie vooraf geschreven vervolgvragen per vraag, afgestemd op leeftijd en in alle acht talen. Ingeklapt tot je erom vraagt, nooit bewaard: SameDay stimuleert het gesprek, maar neemt het niet over.
- **Hoogtepunten van vandaag:** een apart, optioneel onderdeel op het Vandaag-scherm, los van de vraag. Je kunt ze invullen, aanpassen en teruglezen in Herinneringen; leeg laten blokkeert nooit iets.
- **Wisselende spreekvolgorde:** per dag vast (iedereen ziet dezelfde volgorde), wie gisteren begon begint vandaag niet, en je kunt opnieuw schudden.
- **Het SameDay-ritueel:** als er precies een jaar (of meer) geleden een vraag is gesteld, komt die vandaag terug. Andere vragen komen na 6 tot 12 maanden terug, afgewisseld met nieuwe vragen.
- **Vraagcategorieën:** acht categorieën met elk minstens vijf vragen, plus feestdagvragen. Per categorie een korte uitleg, voorbeeldvragen en een eigen schakelaar; uitgeschakelde categorieën doen echt niet meer mee.
- **Persoonlijke tekens:** elk gezinslid kiest een eigen pictogram (dieren, natuur en bloemen, lucht en sterren, sport en spel, symbolen) of alleen de eerste letter, in een eigen kleur. Het teken staat bij de vraag, de spreekvolgorde, antwoorden en herinneringen.
- **Internationale feestdagen en culturele voorkeuren:** algemeen, christelijk, islamitisch, joods, hindoeïstisch en de maankalender, plus landspecifieke dagen (Koningsdag, Sinterklaas, Sint-Maarten, Keti Koti, Driekoningen, Día de Muertos, 23 Nisan, Thanksgiving in de VS en Canada, Moeder- en Vaderdag op de juiste datum per land). Feestdagvragen zijn optioneel.
- **Frequentie:** elke dag, doordeweeks, 3× per week of in het weekend.
- **Meertalig en internationaal:** Nederlands, Engels, Duits, Frans, Spaans, Italiaans, Portugees en Turks. Taal en land (32 landen of internationaal) stel je los van elkaar in; bij de eerste start stelt de app beide voor op basis van je toestel. Vragen hebben een taalonafhankelijke id, dus een vraag kan ook na een taalwissel terugkomen. Antwoorden worden nooit vertaald.
- **Eigen pictogrammen en doodles:** 179 SameDay-pictogrammen en 9 doodles in één handgetekende stijl, zonder emoji of externe iconenbibliotheek. Zie [docs/ICONS.md](docs/ICONS.md).

## Projectstructuur

```
src/
  app/                 schermen (Expo Router, bestandsgebaseerde routes)
    index.tsx          1. welkom
    onboarding/        2. gezin + 3. gezinsleden + voorkeuren
    member.tsx         gezinslid toevoegen/bewerken (modal)
    (tabs)/today.tsx   4. vandaag
    answer.tsx         5. antwoorden + spreekvolgorde
    (tabs)/memories.tsx 6. herinneringen
    compare.tsx        7. toen en nu
    (tabs)/settings.tsx 8. instellingen
  components/          herbruikbare UI (knoppen, kaarten, chips, avatars, iconen…)
  content/             vragencatalogus + vraagteksten per taal, feestdagen, landen
  domain/              types en logica (vraagkeuze, feestdagen, spreekvolgorde)
  data/                fictief voorbeeldgezin en datamigratie
  i18n/                talen (locales.ts) en woordenboeken per taal
  services/            opslag: lokale repository + voorbereide Supabase-repository
  state/               AppProvider (centrale state) en hooks
  theme/               design tokens: kleuren, typografie, afstanden
supabase/migrations/   databaseschema met Row Level Security
docs/ARCHITECTURE.md   architectuur en stappenplan voor Supabase
```

Meer details staan in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
