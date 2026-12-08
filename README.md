# SameDay

*Same table. Same question. A little older.*

SameDay helpt gezinnen om elke avond aan tafel een betekenisvol gesprek te voeren en die herinneringen te bewaren. Na een jaar komt dezelfde vraag terug, en zien jullie hoe de antwoorden zijn veranderd.

Dit is **bouwfase 1**: een interactief prototype voor iOS en Android (React Native + Expo + TypeScript). Het prototype draait volledig op het toestel, met een fictief voorbeeldgezin. De koppeling met Supabase is al voorbereid.

---

## De app openen in Expo Go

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
| 3 | Gezinsleden toevoegen (naam, leeftijd, avatar) | Onboarding stap 2 → *Gezinslid toevoegen* |
| 4 | Vandaag: hoogtepunt + vraag | Na de onboarding, of via *Bekijk het voorbeeldgezin* |
| 5 | Antwoorden met wisselende spreekvolgorde | Vandaag → *Begin het gesprek* (probeer *Andere volgorde*) |
| 6 | Herinneringen | Tab *Herinneringen* (filter per gezinslid) |
| 7 | Toen en nu, naast elkaar | Vandaag → *Vergelijk antwoorden*, of Herinneringen → *Vergelijk* |
| 8 | Instellingen | Tab *Instellingen*: leeftijden, categorieën, taal, frequentie, tradities |

**Tip:** met *Bekijk het voorbeeldgezin* laad je de fictieve Familie Jansen (2 ouders, kinderen van 14, 10 en 5 jaar) met herinneringen van de afgelopen weken en van precies een jaar geleden. De vraag van vandaag is daardoor de vraag van vorig jaar, zodat je meteen het vergelijkscherm ziet.

Dingen om te proberen:
- Zet bij *Instellingen → Feestdagen en tradities* bijvoorbeeld **Joods**, **Islamitisch** of **Hindoeïstisch** aan en kijk naar de banner en de vraag op het Vandaag-scherm.
- Wissel de taal naar **English**: de hele interface verandert direct.
- Kijk in het antwoordscherm hoe de vraag voor **Lieke (5)** eenvoudiger is geformuleerd dan voor de rest.

### Controles voor ontwikkelaars
```bash
npm run typecheck   # TypeScript
npm run lint        # ESLint (eslint-config-expo)
npx expo-doctor     # controleert afhankelijkheden en configuratie
```

---

## Wat zit erin

- **Leeftijdsbewuste vragen:** elke vraag heeft een minimumleeftijd en waar nodig een eenvoudiger formulering voor kinderen tot ongeveer 7 jaar. Leeftijden groeien automatisch mee, omdat we een geboortedatum opslaan.
- **Wisselende spreekvolgorde:** per dag vast (iedereen ziet dezelfde volgorde), wie gisteren begon begint vandaag niet, en je kunt opnieuw schudden.
- **Het SameDay-ritueel:** als er precies een jaar (of meer) geleden een vraag is gesteld, komt die vandaag terug.
- **Internationale feestdagen en culturele voorkeuren:** algemeen, christelijk, islamitisch, joods, hindoeïstisch en de maankalender, gefilterd op land of regio. Op de feestdag zelf (en de avond ervoor) krijg je een passende vraag; daarvoor zie je een aankondiging.
- **Frequentie:** elke dag, doordeweeks, 3× per week of in het weekend.
- **Meertalig:** Nederlands en Engels. De taal van het toestel wordt automatisch herkend.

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
  domain/              types en logica (vraagkeuze, feestdagen, spreekvolgorde)
  data/                voorbeeldvragen, feestdagen, fictief voorbeeldgezin
  i18n/                vertalingen (nl, en)
  services/            opslag: lokale repository + voorbereide Supabase-repository
  state/               AppProvider (centrale state) en hooks
  theme/               design tokens: kleuren, typografie, afstanden
supabase/migrations/   databaseschema met Row Level Security
docs/ARCHITECTURE.md   architectuur en stappenplan voor Supabase
```

Meer details staan in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
