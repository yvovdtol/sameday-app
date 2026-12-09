# Architectuur

## Lagen

```
Schermen (src/app)  ─►  Componenten (src/components)
        │
        ▼
State (src/state/AppProvider)  ─►  Domeinlogica (src/domain)  ◄─  Content (src/content)
        │
        ▼
Repository-interface (src/services/repositories/types.ts)
        ├─ localRepository     (prototype: AsyncStorage op het toestel)
        └─ supabaseRepository  (voorbereid, nog niet actief)
```

- **Schermen** bevatten alleen presentatie en navigatie. Ze lezen state via `useApp()` / `useToday()` en roepen acties aan.
- **Domeinlogica** (`questionEngine.ts`) bestaat uit pure functies zonder React. Ze kiest de vraag van de dag, controleert feestdagen, bepaalt de spreekvolgorde en past de formulering aan op leeftijd. Daardoor is ze makkelijk te testen en later ook op de server (bijv. in een Supabase Edge Function) te gebruiken.
- **Repository:** de UI kent alleen de interface `SameDayRepository`. Overstappen naar Supabase verandert niets aan schermen of state.
- **i18n:** getypeerde sleutels (`t('today.start')`): een ontbrekende of verkeerd gespelde sleutel geeft een TypeScript-fout. Sleutels die uit data komen (feestdag-id's, landcodes, avatarnamen) gaan via `t.dynamic(...)`. Ontbreekt een tekst, dan valt de app terug op Engels. `npm run check:i18n` controleert alle talen.
- **Content** (`src/content`) is los van de code te beheren: een taalonafhankelijke vragencatalogus, vraagteksten per taal, feestdagen met landen en datumregels, en de landenlijst.
- **Design tokens** (`src/theme/tokens.ts`) bevatten alle kleuren, radii, schaduwen en lettertypen (Fraunces voor titels, Inter voor tekst).

## Datamodel

`Family` → `FamilyMember[]` (voornaam, geboortedatum, eigen teken `avatar` + optionele kleur `avatarTone`, rol), `Entry` (één avond: datum, vraag-id, taal, spreekvolgorde) → `Answer[]` (per gezinslid: antwoord, leeftijd op dat moment), en los daarvan `Highlight[]` (datum, gezinslid, tekst, leeftijd, taal: één hoogtepunt per gezinslid per dag). We bewaren de leeftijd bij het antwoord, zodat "toen 9, nu 10" altijd klopt, ook als een geboortedatum later wordt aangepast.

- **Vragen hebben een vaste, taalonafhankelijke id** (`q-superpower`). Een avond bewaart alleen die id; de tekst komt uit het tekstbestand van de huidige taal. Zo kan een vraag na 6–12 maanden terugkomen, ook als het gezin intussen van taal wisselde. Hernoem of hergebruik nooit een id.
- **Antwoorden worden nooit vertaald.** `Entry.locale` legt vast in welke taal ze geschreven zijn; herinneringen en Toen-en-nu tonen dan een melding ("Beantwoord in het Duits").
- **Hoogtepunten staan los van de vraag.** Tot v1.1 zaten ze in `Answer.highlight`; nu in `AppData.highlights` (Supabase: tabel `highlights`). Niets invullen blokkeert nooit het afronden van de vraag.
- **Praat verder** (`followUps` in de catalogus, `f` in de tekstbestanden, `followUpsFor()` in de engine): optionele vervolgvragen met per vraag een minimumleeftijd. Ze worden nooit opgeslagen.
- **Datamigratie** (`src/data/migrate.ts`): bij het laden wordt oudere data bijgewerkt (bijv. `region` → `country`, hoogtepunten uit antwoorden naar `highlights`), zonder antwoordteksten aan te raken. Een al bestaand los hoogtepunt wordt nooit overschreven. De functie is idempotent.

## Beweging

Alle animaties komen uit `src/theme/motion.ts`: alleen fades en crossfades (≈ 350 ms, zachte ease-in-out), nooit springs, schuiven of zoomen. `useCrossfade` wisselt inhoud zonder iets opnieuw te mounten, zodat layout en toetsenbord blijven staan. Alles volgt *Verminder beweging* van het toestel (`ReduceMotion.System` / `useReducedMotion`). Schermovergangen in de stack zijn fades. Op beide platforms gebruikt het antwoordscherm `KeyboardAvoidingView` met `padding` (Android is edge-to-edge, het venster krimpt niet meer mee) en invoervelden met een vaste hoogte, zodat er niets verspringt.

## Vraag van de dag

1. **Feestdag** (alleen als de categorie *Feestdagen* aan staat): op de dag zelf en de avond ervoor, als de traditie aan staat en de feestdag in het gekozen land gevierd wordt.
2. **Jaardag:** de vraag van precies een jaar (of meer) geleden, als de categorie nog aan staat.
3. **Rotatie** binnen de ingeschakelde categorieën en passend bij de jongste: nieuwe vragen, afgewisseld met vragen die 6–12 maanden geleden zijn gesteld (`RESURFACE_MIN_DAYS` = 182, voorrang na 365 dagen). Is alles recent gesteld, dan kiest de app de vraag die het langst geleden is.

## Uitbreiden

**Een taal toevoegen**
1. Voeg de code toe aan `Locale` (`src/domain/types.ts`) en aan `LOCALES` (`src/i18n/locales.ts`), met de eigen naam van de taal.
2. Kopieer `src/i18n/dictionaries/en.ts` naar `<code>.ts`, vertaal, en registreer hem in `src/i18n/index.ts`. TypeScript meldt ontbrekende sleutels.
3. Kopieer `src/content/questions/text/en.ts`, vertaal, en registreer hem in `src/content/questions/index.ts`.
4. Voeg de code toe aan de `locale`-check in een nieuwe Supabase-migratie (`entries.locale`).
5. Draai `npm run check:i18n`.

**Een land toevoegen:** een regel in `src/content/countries.ts` (voorgestelde taal en tradities), de naam in elk woordenboek (`countries.<code>`) en eventueel eigen feestdagen in `src/content/holidays.ts`.

**Een feestdag toevoegen:** een item in `src/content/holidays.ts` met landen (`'all'` of een lijst), een datumregel (`fixed`, `nth` weekdag of een `list` met data) en een `questionId`. Varianten van één feestdag (Moederdag per land) delen `nameKey` en vraag.

**Een vraag of categorie toevoegen:** vraag in `src/content/questions/catalog.ts` plus tekst in elk taalbestand. Vervolgvragen (*Praat verder*): zet in de catalogus `followUps: [minimumleeftijd, …]` en in elk taalbestand evenveel teksten in `f` (zelfde volgorde); `npm run check:i18n` controleert dat. Een nieuwe categorie: `QuestionCategory` (types), `CATEGORIES` (`src/domain/options.ts`), een pictogram in `CATEGORY_ICONS` en `categories.*` + `categoryInfo.*` in elk woordenboek.

**Een avatar toevoegen:** zet een pictogramnaam in een groep in `src/components/avatars/library.ts` en de naam in elk woordenboek (`avatarNames.*`).

## Supabase activeren (fase 2)

1. Maak een Supabase-project aan en voer de migraties in `supabase/migrations/` op volgorde uit (`0001_init.sql`, `0002_avatars_i18n.sql`, `0003_highlights.sql`), via de SQL-editor of `supabase db push`. `0003` is puur aanvullend: een nieuwe tabel `highlights` (met RLS), eenmalig gevuld uit `answers.highlight` met `on conflict do nothing`; er wordt niets verwijderd, zodat oudere app-versies blijven werken.
2. Kopieer `.env.example` naar `.env.local` en vul `EXPO_PUBLIC_SUPABASE_URL` en `EXPO_PUBLIC_SUPABASE_ANON_KEY` in.
3. Bouw de inlogschermen (bijv. e-mail met magic link of Sign in with Apple/Google) met `getSupabase().auth`.
4. Zet `USE_SUPABASE = true` in `src/services/repositories/index.ts`.
5. Migreer bij de eerste login de lokale gegevens met `repository.replaceAll(localData)`.

### Beveiliging en privacy
- **Row Level Security** op alle tabellen: een ingelogde ouder kan alleen rijen van een gezin zien waarvan hij of zij `family_guardian` is.
- Kinderen hebben geen account. We slaan alleen voornaam, geboortedatum, een gekozen teken en kleur op: geen achternaam, foto's of contactgegevens. Het teken is een getekend pictogram of een letter, nooit een foto.
- Taal en land zijn gezinsinstellingen; de app leest de toestelinstellingen alleen lokaal om bij de eerste start een voorstel te doen, en stuurt die nergens heen.
- De app bevat alleen de publieke *anon key*. De *service-role key* komt nooit in de app.
- Sessietokens worden opgeslagen in de iOS Keychain / Android Keystore (`expo-secure-store`, `secureStorage.ts`).
- `create_family` is een `security definer`-functie die een gezin en de eigenaar in één keer aanmaakt, en weigert bestaande id's.
- Een gezin verwijderen verwijdert via `on delete cascade` ook alle leden, avonden en antwoorden (recht op vergetelheid, AVG).
- **Prototype:** de lokale opslag (AsyncStorage) is niet versleuteld. Dat is acceptabel voor fictieve testdata, maar niet voor echte gezinsgegevens.

## Bekende beperkingen van het prototype
- De herinneringstijd wordt alleen getoond; meldingen (`expo-notifications`) komen in een volgende fase.
- De data van islamitische feestdagen zijn een benadering (ze hangen af van de maanwaarneming). De feestdagentabel hoort later in Supabase thuis, zodat die zonder app-update kan worden bijgewerkt.
- De vragenbibliotheek is een voorbeeldset (± 40 vragen).
