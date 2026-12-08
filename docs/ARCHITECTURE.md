# Architectuur

## Lagen

```
Schermen (src/app)  ─►  Componenten (src/components)
        │
        ▼
State (src/state/AppProvider)  ─►  Domeinlogica (src/domain)  ◄─  Data (src/data)
        │
        ▼
Repository-interface (src/services/repositories/types.ts)
        ├─ localRepository     (prototype: AsyncStorage op het toestel)
        └─ supabaseRepository  (voorbereid, nog niet actief)
```

- **Schermen** bevatten alleen presentatie en navigatie. Ze lezen state via `useApp()` / `useToday()` en roepen acties aan.
- **Domeinlogica** (`questionEngine.ts`) bestaat uit pure functies zonder React. Ze kiest de vraag van de dag, controleert feestdagen, bepaalt de spreekvolgorde en past de formulering aan op leeftijd. Daardoor is ze makkelijk te testen en later ook op de server (bijv. in een Supabase Edge Function) te gebruiken.
- **Repository:** de UI kent alleen de interface `SameDayRepository`. Overstappen naar Supabase verandert niets aan schermen of state.
- **i18n:** getypeerde sleutels (`t('today.start')`): een ontbrekende of verkeerd gespelde sleutel geeft een TypeScript-fout. Vragen en feestdagen hebben zelf een `LocalizedText` (`{ nl, en }`), dus een nieuwe taal toevoegen betekent: een woordenboek in `src/i18n` toevoegen en de `Locale`-type uitbreiden.
- **Design tokens** (`src/theme/tokens.ts`) bevatten alle kleuren, radii, schaduwen en lettertypen (Fraunces voor titels, Inter voor tekst).

## Datamodel

`Family` → `FamilyMember[]` (voornaam, geboortedatum, avatar, rol), `Entry` (één avond: datum, vraag, spreekvolgorde) → `Answer[]` (per gezinslid: hoogtepunt, antwoord, leeftijd op dat moment). We bewaren de leeftijd bij het antwoord, zodat "toen 9, nu 10" altijd klopt, ook als een geboortedatum later wordt aangepast.

## Supabase activeren (fase 2)

1. Maak een Supabase-project aan en voer `supabase/migrations/0001_init.sql` uit (via de SQL-editor of `supabase db push`).
2. Kopieer `.env.example` naar `.env.local` en vul `EXPO_PUBLIC_SUPABASE_URL` en `EXPO_PUBLIC_SUPABASE_ANON_KEY` in.
3. Bouw de inlogschermen (bijv. e-mail met magic link of Sign in with Apple/Google) met `getSupabase().auth`.
4. Zet `USE_SUPABASE = true` in `src/services/repositories/index.ts`.
5. Migreer bij de eerste login de lokale gegevens met `repository.replaceAll(localData)`.

### Beveiliging en privacy
- **Row Level Security** op alle tabellen: een ingelogde ouder kan alleen rijen van een gezin zien waarvan hij of zij `family_guardian` is.
- Kinderen hebben geen account. We slaan alleen voornaam, geboortedatum en avatar op: geen achternaam, foto's of contactgegevens.
- De app bevat alleen de publieke *anon key*. De *service-role key* komt nooit in de app.
- Sessietokens worden opgeslagen in de iOS Keychain / Android Keystore (`expo-secure-store`, `secureStorage.ts`).
- `create_family` is een `security definer`-functie die een gezin en de eigenaar in één keer aanmaakt, en weigert bestaande id's.
- Een gezin verwijderen verwijdert via `on delete cascade` ook alle leden, avonden en antwoorden (recht op vergetelheid, AVG).
- **Prototype:** de lokale opslag (AsyncStorage) is niet versleuteld. Dat is acceptabel voor fictieve testdata, maar niet voor echte gezinsgegevens.

## Bekende beperkingen van het prototype
- De herinneringstijd wordt alleen getoond; meldingen (`expo-notifications`) komen in een volgende fase.
- De data van islamitische feestdagen zijn een benadering (ze hangen af van de maanwaarneming). De feestdagentabel hoort later in Supabase thuis, zodat die zonder app-update kan worden bijgewerkt.
- De vragenbibliotheek is een voorbeeldset (± 40 vragen).
