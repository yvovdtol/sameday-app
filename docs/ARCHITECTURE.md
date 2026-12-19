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
- **Design tokens** (`src/theme/tokens.ts`) bevatten alle kleuren, radii, schaduwen en lettertypen (Lora voor titels, Inter voor tekst; het logo blijft Fraunces als paden).

## Datamodel

`Family` → `FamilyMember[]` (voornaam, leeftijdscategorie `ageGroup`, voor kinderen een geschatte referentiedatum `birthDate`, eigen teken `avatar` + optionele kleur `avatarTone`, rol), `Entry` (één avond: datum, vraag-id, taal, spreekvolgorde) → `Answer[]` (per gezinslid: antwoord en de leeftijd of categorie op dat moment), en los daarvan `Highlight[]` (datum, gezinslid, tekst, leeftijd of categorie, taal: één hoogtepunt per gezinslid per dag).

- **Leeftijdscategorieën** (`src/domain/age.ts`, besluit A5 in `docs/PROJECTBESLUITEN.md`): kinderen tot en met 12 hebben een leeftijd in jaren (`birthDate` is een geschatte referentiedatum, geen echte geboortedatum), tieners (13–17) en volwassenen alleen hun categorie. Een kind dat 13 wordt, wordt automatisch tiener en verliest de referentiedatum. Bij een antwoord bewaren we `ageAtAnswer` (kind) of `groupAtAnswer` (tiener, volwassene); bij een hoogtepunt `ageAtHighlight` of `groupAtHighlight`. Zo klopt "toen 9, nu 10" bij kinderen, zonder exacte leeftijden van volwassenen. De vraagkeuze gebruikt `questionAge()`: geen enkele vraag of vervolgvraag heeft een drempel boven 12, dus de kwaliteit blijft gelijk (getest in `tests/ages.test.mts`).

- **Vragen hebben een vaste, taalonafhankelijke id** (`q-superpower`). Een avond bewaart alleen die id; de tekst komt uit het tekstbestand van de huidige taal. Zo kan een vraag na 6–12 maanden terugkomen, ook als het gezin intussen van taal wisselde. Hernoem of hergebruik nooit een id.
- **Antwoorden worden nooit vertaald.** `Entry.locale` legt vast in welke taal ze geschreven zijn; herinneringen en Toen-en-nu tonen dan een melding ("Beantwoord in het Duits").
- **Hoogtepunten staan los van de vraag.** Tot v1.1 zaten ze in `Answer.highlight`; nu in `AppData.highlights` (Supabase: tabel `highlights`). Niets invullen blokkeert nooit het afronden van de vraag.
- **Praat verder** (`followUps` in de catalogus, `f` in de tekstbestanden, `followUpsFor()` in de engine): optionele vervolgvragen met per vraag een minimumleeftijd. Ze worden nooit opgeslagen.
- **Datamigratie** (`src/data/migrate.ts`): bij het laden wordt oudere data bijgewerkt (bijv. `region` → `country`, hoogtepunten uit antwoorden naar `highlights`, leeftijden vanaf 13 naar de categorie), zonder antwoordteksten aan te raken. Een al bestaand los hoogtepunt wordt nooit overschreven. De functie is idempotent.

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

## Back-up en herstel

Besluiten B1–B6 in `docs/PROJECTBESLUITEN.md`. Code: `src/domain/backup.ts` (formaat, versleuteling, controle), `src/services/backup/` (herstelcode, delen en kiezen, veilig vervangen), schermen `src/app/backup.tsx` en `src/app/restore.tsx`, instellingen `src/components/BackupSettings.tsx`.

- **Bestand** `sameday-backup-JJJJ-MM-DD.sameday` (JSON): `{ format: 'sameday-backup', version: 1, kdf: { name: 'scrypt', N, r, p, salt }, cipher: 'xchacha20-poly1305', nonce, data, check }`.
  - Sleutel: scrypt (RFC 7914, `@noble/hashes`) uit de herstelcode, N = 2^14, r = 8, p = 1, zout van 16 bytes (tot 12-12-2026: 2^15; die bestanden blijven te openen). Waarom niet hoger: de herstelcode is altijd 120 willekeurige bits uit de app, nooit door een mens gekozen, dus raden is onhaalbaar ongeacht de kosten; 2^15 duurde op een Android-testtelefoon ongeveer 10 seconden. De parameters staan in het bestand, zodat ze later kunnen veranderen; bij het openen gelden grenzen (N tussen 2^14 en 2^17) tegen gemanipuleerde bestanden.
  - Inhoud: XChaCha20-Poly1305 (`@noble/ciphers`) met een nonce van 24 bytes. De kop (versie, kdf-parameters, zout, cipher) is als *associated data* aan de inhoud gekoppeld: wie iets aan kop of inhoud verandert, krijgt het bestand niet open.
  - `check` is een gewone SHA-256-vingerafdruk, geen beveiliging: alleen om "beschadigd" te onderscheiden van "verkeerde code".
  - Binnenin: `{ schema: 1, createdAt, app: { version }, data: AppData, access? }`. `access` is de proefperiode-administratie (zie hieronder).
- **Herstelcode:** 25 tekens Crockford-base32 (120 willekeurige bits + 1 controleteken met oneven gewichten, dus elke tikfout in één teken wordt herkend). Gemaakt op het toestel, bewaard in SecureStore (`sameday.backupcode.v1`, *this device only*), in de app opnieuw te bekijken. Invoer is vergevingsgezind: kleine letters, spaties, streepjes, O → 0 en I/L → 1. Na een herstel bewaart de nieuwe telefoon de gebruikte code, zodat volgende back-ups dezelfde code hebben. Web: in de browseropslag (alleen voorvertoning).
- **Terugzetten** (`replaceDataSafely`): 1) eerst openen, controleren (vorm, versie) en `migrateData` toepassen, zonder iets te wijzigen; 2) samenvatting tonen en bevestigen; 3) huidige gegevens versleuteld opzij zetten (`…:before-restore`); 4) schrijven en teruglezen; 5) bij een fout de oude gegevens terugzetten; 6) pas daarna de kopie wissen. Stopt de app halverwege, dan ruimt `finishInterruptedRestore` dat bij de volgende start op of zet de oude gegevens terug.
- **Versies:** een nieuwere container of een nieuwer `schema` wordt geweigerd ("werk de app eerst bij"); oudere inhoud gaat door `migrateData`.
- **Bestanden op het toestel:** een back-up wordt in de cachemap geschreven en via het deelmenu aangeboden (`expo-sharing`); oudere back-upbestanden in de cache worden bij een nieuwe back-up opgeruimd. Kiezen gaat via `expo-document-picker`; de kopie in de cache wordt direct na het lezen gewist. "Alle gegevens verwijderen" wist ook de herstelcode, de proefperiode-administratie, opzijgezette kopieën en back-upbestanden in de cache.
- **Herinnering en melding:** een maandelijkse lokale melding (standaard uit) via `syncReminders` (één `DATE`-trigger, elke 30 dagen vanaf de laatste back-up, nooit dagelijks). Op Vandaag een rustige kaart na 60 dagen zonder back-up (pas bij ten minste 5 avonden), met "Later" (30 dagen).
- **Platform:** het bestand is platformonafhankelijk (alleen JSON en base64), dus iPhone ↔ Android werkt. Op een echt toestel nog niet getest (Fase 4).
- **Tests:** `tests/backup.test.mts` (code, rondgang, verkeerde code, tikfouten, beschadigd, afgekapt, ander bestand, gemanipuleerde kop, nieuwere versie, oude versie met migratie, terugdraaien, onderbroken herstel, opslag van de code, herinneringsmoment, melding) en `tests/e2e/backup-flow.cjs` (webversie, van back-up maken tot herstel op een leeg toestel).
- **Later onderzoeken:** automatische back-ups naar de eigen opslag van het gezin (iCloud Drive / Google Drive). Kan alleen met een eigen koppeling per platform (bijv. de iCloud-container van de app of de Google Drive-app-map met inloggen bij Google), dus met extra toestemmingen en een nieuwe juridische toets. Niet gebouwd.

## Toegang, proefperiode en abonnement (uitgeschakeld)

Besluiten V1–V7 en P1–P6 in `docs/PROJECTBESLUITEN.md`; onderzoek in `docs/ABONNEMENT-EN-WINKELS.md`.

- `src/config/commerce.ts`: `enabled: false`, `trialDays: 14`. Zolang dit uit staat: iedereen volledige toegang (`freeBeta`), geen proefstart, geen opslag, geen winkelcontact, geen betaalbibliotheek.
- `src/domain/access.ts` (puur): `accessState()` geeft `freeBeta`, `trial`, `subscribed` of `expired`. `canAddMoments()` bepaalt of er nieuwe momenten bij kunnen; bekijken, exporteren, back-up, herstel en verwijderen blijven altijd beschikbaar.
- `src/services/access.ts`: `trialStartedAt` en `lastSeenAt`, versleuteld onder `sameday:access:v1`, alleen op het toestel. Geen apparaat-id. `EntitlementProvider` is de plek voor StoreKit / Play Billing (nu `noEntitlements`).
- **Klok terugzetten:** alle controles gebruiken `max(nu, lastSeenAt)`.
- **Back-up:** de administratie reist mee; bij herstel geldt de vroegste `trialStartedAt` en de laatste `lastSeenAt` (`mergeAccess`), dus herstel verlengt of herstart nooit een proefperiode. Waarden uit een bestand worden gefilterd (`sanitizeAccess`); een back-up geeft nooit betaalde toegang.
- **Tests:** `tests/access.test.mts`.

## Account en cloudkopie (bevroren, alleen staging)

> **Besluit A3 (12-12-2026):** er komt geen centrale database met gezinsgegevens. Deze code blijft alleen voor het testprofiel met fictieve gegevens en wordt niet verder ontwikkeld. De Supabase-tabellen verwachten nog `birth_date` en `age_at_answer` voor iedereen; gezinsleden zonder leeftijd (tieners, volwassenen) kunnen daar dus niet meer worden opgeslagen. Het schema is bewust niet aangepast (geen databasemigratie zonder toestemming).

**Stand (2026-12-10):** gebouwd en getest met nepdiensten (`tests/cloud.test.mts`). Op het echte staging-project via Expo Go (iPhone) getest: inloggen met code ✅, cloudkopie van het fictieve voorbeeldgezin in het testprofiel ✅. Daarna ook ✅: wijzigingen automatisch nasturen, offline wachten en later versturen, account verwijderen (account en cloudgezin weg, telefoon houdt zijn gegevens). Herstel op een leeg toestel ✅ (testprofiel gewist en uit de cloud teruggezet, met antwoorden en hoogtepunten). Nog niet gebouwd of getest: twee telefoons tegelijk (medeouder).

- **Testprofiel:** in die builds staat in *Instellingen → Privacy en gegevens* een schakelaar *Testprofiel met fictieve gegevens* (`src/services/profile.ts`). Het testprofiel heeft eigen opslag (`sameday:test:data:v1`, wachtrij `sameday:test:cloud:v1`); het eigen gezin (`sameday:data:v1`) wordt nooit naar de cloud gestuurd en blijft bij wisselen onaangeraakt. Account en cloud zijn alleen in het testprofiel bereikbaar, en vóór een cloudkopie moet de ouder bevestigen dat de gegevens fictief zijn. *Vandaag* toont dan "Testprofiel · alleen fictieve gegevens".
- **Aan of uit:** alleen builds met `EXPO_PUBLIC_SUPABASE_URL` en `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` tonen *Instellingen → Account en cloud (test)*. Die variabelen horen alleen in de EAS-omgeving `preview`, voor het staging-project. Productiebuilds hebben ze niet: daar verandert niets. De bètabuild voor testers (`eas.json` → `beta`) zet bovendien `EXPO_PUBLIC_CLOUD_OFF=1`, waardoor de cloud uit blijft, ook als er per ongeluk variabelen aanwezig zijn.
- **Inloggen** (`src/services/cloud/auth.ts`, scherm `src/app/account.tsx`): alleen ouders, met een code van 6 cijfers per e-mail (`signInWithOtp` / `verifyOtp`), zonder wachtwoord. De sessie staat in de Keychain/Keystore (`secureStorage.ts`); in de webvoorvertoning in de browseropslag.
- **Telefoon eerst** (`src/services/cloud/syncedRepository.ts`): elke wijziging wordt eerst op de telefoon bewaard (versleuteld), precies als zonder account. Is de telefoon gekoppeld aan een cloudgezin, dan wordt het gewijzigde deel gemarkeerd en daarna verstuurd. Lukt dat niet (offline, uitgelogd), dan blijft de markering staan en wordt het later verstuurd: bij het openen van de app, na het inloggen of met *Nu bijwerken*. De wachtrij (`sameday:cloud:v1`) bevat alleen id's en datums, geen namen of antwoorden.
- **Overzetten** (`upload()` in `src/services/cloud/service.ts`): via `migrateLocalToCloud()`. Lokale gegevens worden nooit verwijderd; een bestaand cloudgezin wordt nooit overschreven (`cloudNotEmpty`); oude id's krijgen een UUID, op de telefoon én in de cloud; pas `done` na teruglezen en vergelijken.
- **Nieuwe telefoon** (`restore()`): alleen op een telefoon zonder gezin; zet het cloudgezin terug en koppelt.
- **Uitloggen:** verstuurt eerst wat nog wacht, ontkoppelt dan. Alles blijft op de telefoon.
- **Account verwijderen:** `delete_my_account()` (`0006`) wist het account en het cloudgezin; de telefoon houdt zijn gegevens (die zijn apart te wissen via *Alle gegevens verwijderen*).
- **Ander gezin op de telefoon** (opnieuw beginnen, voorbeeldgezin, alles wissen): de koppeling stopt, zodat er nooit gegevens in het verkeerde cloudgezin komen.
- **Nog niet gebouwd:** wijzigingen van een *andere* telefoon ontvangen (twee ouders tegelijk). Tijdens de bèta gebruikt een gezin één telefoon per account; de laatste wijziging per onderdeel wint. Ook Sign in with Apple/Google en `USE_SUPABASE` (de cloud als enige opslag) zijn niet gebouwd.

### Staging-project instellen
1. Migraties: `bash supabase/tests/bundle-staging.sh` en het resultaat in de SQL Editor uitvoeren (één transactie). Controle: `supabase/tests/isolation.test.sql` in de SQL Editor (alles wordt teruggedraaid).
2. Auth: e-mail met code (OTP 6 cijfers, 10 minuten), eigen SMTP, e-mailtemplates met `{{ .Token }}`.
3. EAS-omgeving `preview`: `EXPO_PUBLIC_SUPABASE_URL` en `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (publiek, geen geheim). Nooit de *service-role key* of het databasewachtwoord.

### Beveiliging en privacy
- **Row Level Security** op alle tabellen: een ingelogde ouder kan alleen rijen van een gezin zien waarvan hij of zij `family_guardian` is.
- Kinderen hebben geen account. We slaan alleen voornaam, een geschatte leeftijd (als referentiedatum, geen echte geboortedatum), een gekozen teken en kleur op: geen achternaam, foto's of contactgegevens. Het teken is een getekend pictogram of een letter, nooit een foto.
- Taal en land zijn gezinsinstellingen; de app leest de toestelinstellingen alleen lokaal om bij de eerste start een voorstel te doen, en stuurt die nergens heen.
- De app bevat alleen de publieke *publishable/anon key*. De *service-role key* komt nooit in de app.
- Sessietokens worden opgeslagen in de iOS Keychain / Android Keystore (`expo-secure-store`, `secureStorage.ts`).
- `create_family` is een `security definer`-functie die een gezin en de eigenaar in één keer aanmaakt, en weigert bestaande id's.
- Een gezin verwijderen verwijdert via `on delete cascade` ook alle leden, avonden, antwoorden en hoogtepunten. Eén gezinslid met herinneringen verwijderen kan niet (`on delete no action`, sinds `0005`): de app archiveert dan. ⛔ Niet juridisch gecontroleerd.
- **Lokale opslag:** op iOS en Android versleuteld (`src/services/storage/dataCipher.ts`): XChaCha20-Poly1305 met een sleutel in de Keychain/Keystore. Opgeslagen tekst begint met `sdenc1:`; platte JSON van oudere versies wordt nog gelezen en bij de volgende opslag versleuteld. Ontbreekt de sleutel, dan wordt er bij het lezen géén nieuwe gemaakt: de gegevens worden bewaard als kopie en de app meldt het probleem. Web: onversleuteld (geen sleutelopslag). Nog niet op een echt toestel getest.
- **Databasetests:** `npm run test:db` (map `supabase/tests/`) test alle migraties en de scheiding tussen gezinnen op een tijdelijke lokale PostgreSQL. Vereist PostgreSQL 16 op de machine.

## Bekende beperkingen van het prototype
- Herinneringen zijn lokale meldingen (`expo-notifications`, `src/services/reminders.ts`): één wekelijkse trigger per vraagdag op lokale tijd, zodat zomer- en wintertijd en reizen geen verschuiving geven. Op Android zonder "exacte alarmen" kan een melding een paar minuten later komen. Nog niet op een echt toestel getest.
- Tests: `npm test` draait de unittests in `tests/` (domeinlogica, export, overzetten naar de cloud).
- De data van islamitische feestdagen zijn een benadering (ze hangen af van de maanwaarneming). De feestdagentabel hoort later in Supabase thuis, zodat die zonder app-update kan worden bijgewerkt.
- De vragenbibliotheek is een voorbeeldset (± 40 vragen).
