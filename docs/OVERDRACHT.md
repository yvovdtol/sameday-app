# Overdracht: stand van SameDay

> Stand: 14 december 2026, ±19:00. Geschreven aan het eind van een lange Claude-sessie, zodat een nieuwe sessie of een ander gesprek direct verder kan.
> Ontwikkelbranch: `ccr-035127c7-43u20f`. Alles is gecommit en gepusht. `main` wordt alleen door de eigenaar samengevoegd via een pull request.

## 1. Wat er klaar is

### App (Expo SDK 58, React Native 0.88)
- Volledige app: vraag van de dag, spreekvolgorde, antwoorden, herinneringen en hoogtepunten, jaaroverzicht, gezin met leeftijdscategorieën, 8 talen (700 teksten).
- Local-first: gezinsgegevens blijven op de telefoon. Versleutelde back-up en herstel zijn gebouwd. Zie `docs/PROJECTBESLUITEN.md`.
- Proefperiode en toegangslogica zijn voorbereid, maar **betalingen staan uit**.
- In de productiebuild staat de cloud uit (`EXPO_PUBLIC_CLOUD_OFF=1`): geen Supabase, geen feedback naar een server, geen update-controle bij Expo.
- Laatste wijzigingen (13–14 dec):
  - subtiele overgangen en kleine animaties (`src/theme/motion.ts`), die "Beweging verminderen" respecteren; geen glinsters meer;
  - geen leeftijden meer bij de vraag van de dag;
  - het gesprek van vandaag terugzien, met "Alsnog invullen" en een potlood om aan te passen.
- Alle controles slaagden bij de laatste codewijziging: `npm test`, e2e, `tsc`, lint, `check:i18n`, `brand:check` en `site:check`.

### Builds (EAS, account samedayapp)
| Soort | Build | Gebruik |
|-------|-------|---------|
| AAB (Google Play) | `50bf8228`, versionCode 6, versie 1.0.0 | Eerste release in de gesloten test |
| AAB (Google Play) | `adced6d9`, versionCode 8 | **Nieuwste**: lettertype Lora, gast aan tafel, geen voorbeeldgezin. Upload als nieuwe release |
| APK (direct installeren) | `fb7d08f0` | Testen op Android buiten Play |
| Expo Go (iPhone) | update op kanaal `preview` | QR-code `docs/expo-go-qr.png`. De telefoon moet ingelogd zijn op het samedayapp-account |

### Website
De privacyverklaring en voorwaarden (versie 1.2, **concept**) staan online:
- https://yvovdtol.github.io/sameday-app/privacy/
- https://yvovdtol.github.io/sameday-app/terms/

### Google Play Console (14 dec, door de eigenaar)
- Ontwikkelaarsaccount betaald en identiteit geverifieerd.
- App *SameDay* aangemaakt: pakket `app.sameday.mobile`, standaardtaal Engels (en-US), gratis.
- App-content ingevuld:
  - privacy-URL ingesteld;
  - geen advertenties;
  - geen inloggegevens nodig;
  - PEGI 3;
  - doelgroep 18+;
  - gegevensveiligheid: niets verzameld;
  - advertentie-ID: nee;
  - geen overheids-, financiële of gezondheidsapp.
- Engelse winkelvermelding met pictogram, banner en 5 schermen; categorie Ouderschap.
- Gesloten test *Alpha* ingesteld:
  - landen: Nederland en België;
  - testers: Google Groep `sameday-testers@googlegroups.com`;
  - feedback: sameday.familyapp@gmail.com;
  - release `6 (1.0.0)`.
- **14 wijzigingen ingediend ter beoordeling en goedgekeurd.** De gesloten test staat in de Play Store voor testers. De app is nog niet openbaar gepubliceerd.

Details staan in `docs/GOOGLE-PLAY.md`.

## 2. Wat er nog moet (op volgorde)

1. ✅ **Goedkeuring door Google** is binnen.
2. **Na goedkeuring:**
   - Kopieer de aanmeldlink van de gesloten test (*Testen → Gesloten testen → Alpha → Testers*).
   - Zet in de Google Groep een welkomsttekst.
   - Nodig 15–20 gezinnen uit: eerst lid worden van de groep, dan de link openen en op **Tester worden** tikken. Een uitnodigingstekst staat in `docs/GOOGLE-PLAY.md` (§ uitnodiging) en `docs/TESTAFSPRAAK.md`.
   - **Zet de testlink nooit in `src/config/links.ts`.** De Social Media Manager plaatst wat daar staat publiekelijk.
3. **14 dagen testen** met minstens 12 testers die al die tijd aangemeld blijven. Verzamel feedback via sameday.familyapp@gmail.com.
4. **Nederlandse winkelvermelding (nl-NL)** toevoegen via *Winkelvermelding → Vertalingen beheren* (overgeslagen op 14 dec). De teksten staan in `docs/GOOGLE-PLAY.md` §3, de Nederlandse afbeeldingen in `store/google-play/`.
5. **Productietoegang aanvragen** bij Google na de 14 dagen. Officieel publiceren gebeurt **alleen met toestemming van de eigenaar**.
6. **Later, niet nu:**
   - het conceptlabel van de privacyverklaring pas verwijderen na een juridische controle (open punten in `docs/PRIVACY-VERWERKINGEN.md`);
   - iOS en Apple Developer (`docs/APPLE-REVIEW-PROEF.md`);
   - betalingen of abonnementen (`docs/ABONNEMENT-EN-WINKELS.md`);
   - automatisch uploaden met `eas submit`, waarvoor een Google-serviceaccountsleutel nodig is, die de eigenaar zelf op expo.dev zet.

**Wijzigt de code nog vóór de upload van een nieuwe versie?** Maak dan een nieuwe AAB:

```
npx eas-cli@latest build --platform android --profile production
```

Upload die als nieuwe release in dezelfde gesloten test. EAS verhoogt de versionCode vanzelf.

## 3. Afspraken die blijven gelden

- Alleen fictieve testgegevens. Supabase niet activeren voor gezinsgegevens.
- Geen onomkeerbare databasemigraties zonder toestemming.
- Geen betaalde diensten of abonnementen afsluiten zonder toestemming.
- Betalingen niet activeren.
- Niet officieel publiceren zonder toestemming.
- Geen privéadres publiceren.
- Het conceptlabel niet automatisch weghalen.
- Geen tracking- of identificatiesysteem bouwen.
- Geen onbewezen privacyclaims.
- Nooit geheimen in de chat of in de repository.
- De Social Media Manager werkt alleen in `social-media/` (branch `social-media`) en heeft geen toegang tot gezinsgegevens of geheimen.
- Animaties: subtiel, geen overkill.
- De eigenaar wil bij instellingen in Play, Expo, Supabase of Apple begeleid worden met **één concrete handeling per keer**, en daarna op bevestiging wachten.
- Na elke wijziging: werk `docs/WIJZIGINGEN.md`, `docs/APP-FUNCTIONALITEITEN.md` en `docs/ROADMAP.md` bij. Draai de controles uit `CLAUDE.md` vóór elke push.

## 4. Handige commando's

| Doel | Commando |
|------|----------|
| Webpreview | `npx expo start --web`. Herstart na elke wijziging; bestanden worden in de cloudcontainer niet bewaakt |
| Controles | `npm test`, `npm run test:e2e`, `npx tsc --noEmit`, `npx expo lint`, `npm run check:i18n`, `npm run brand:check` |
| Store-afbeeldingen | `node scripts/store/google-play.cjs` (met de webpreview aan) |
| Expo Go-update | `npx eas-cli@latest update --branch preview --environment preview --platform all --message "..."` |
| Status van een build | `npx eas-cli@latest build:view <id>` |
