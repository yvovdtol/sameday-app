# Onderzoek: beperking van het Meta-advertentieaccount van SameDay

**Datum:** 10 december 2026 · **Opgesteld door:** Social Media Manager (Claude) · **Status:** Meta-stop actief

**Aanleiding:** Meta heeft het advertentieaccount van SameDay beperkt wegens vermoedelijk ongeoorloofde automatisering. De eigenaar verifieert zijn identiteit en vraagt een beoordeling aan.

Dit rapport noemt alleen wat de logs aantonen. Waar bewijs ontbreekt, staat dat er. Er worden geen conclusies getrokken over de oorzaak.

## 1. Direct genomen maatregelen

| Maatregel | Waar |
|-----------|------|
| Meta-stop: zolang dit bestand bestaat, weigert de code elke echte aanroep naar Meta | `content/meta-freeze.json`, `generator/publish.mjs` (`assertMetaAllowed`), `generator/insights.mjs` |
| Schema's verwijderd uit `social-publish`, `social-insights` en `social-token`. Ze draaien alleen handmatig en alleen als repovariabele `META_ACTIVITY_ALLOWED` `true` is | `.github/workflows/` |
| Noodstop voor publiceren aangezet (`/stop`) | `content/control.json` |
| Beleid vastgelegd: alleen officiële API's, geen browserautomatisering of nagebootste activiteit, toets vooraf | `CLAUDE.md`, `strategie/AUTOMATISERING.md` §11 |
| Test toegevoegd die controleert dat de stop werkt (zonder netwerk) | `tests/meta-freeze.test.mjs` |

Bij dit onderzoek is niets naar Meta gestuurd. Er zijn geen tests, inlogpogingen of API-aanroepen naar Meta gedaan.

## 2. Bevindingen per bron

| Bron | Wat is bekeken | Bevinding |
|------|----------------|-----------|
| GitHub Actions (API, alleen lezen) | lijst van workflows en alle runs | **0 geregistreerde workflows, 0 runs ooit.** `main` bevat alleen de eerste commit. Geplande workflows draaien alleen vanaf de standaardbranch, dus `social-publish`, `social-insights` en `social-token` zijn nooit uitgevoerd. |
| Git-geschiedenis (alle branches) | auteurs en commits | Geen commits van `sameday-social-bot`, dus geen enkele workflow heeft iets vastgelegd. |
| `content/queue.json` | status van alle items | 35 × `pending`, 0 × `approved`, 0 × `published`, 0 × `failed`. Er is nooit iets gepubliceerd. |
| `content/insights*.json` | bestaat het? | Nee. Er zijn nooit statistieken opgehaald. |
| Code (`generator/`, workflows) | alle verwijzingen naar Meta-domeinen | Alleen het officiële `graph.instagram.com` (Content Publishing, Insights, `refresh_access_token`). Playwright rendert alleen lokale HTML (`setContent`, `file://`) en opent geen Meta-site. Er is geen code om te volgen, liken, reageren, berichten te sturen of te scrapen. |
| Logboek Claude-sessie "SameDay Insta Manager" (9 december, 18:32–20:48 UTC) | tool-aanroepen en antwoorden | Geen aanroepen naar Meta-domeinen en geen browser- of computergebruik. Claude gaf **handmatige stappen** die de eigenaar zelf uitvoerde: tweestapsverificatie, profielfoto, naam en bio, categorie, ontwikkelaarsaccount op developers.facebook.com, en de app "SameDay Publisher" (ontwikkelmodus, bedrijfsportfolio "SameDay"). |
| Logboek van diezelfde sessie, 08:24–18:32 UTC | – | **Niet volledig doorzocht** (zeer groot). Wel bekend: in die periode zijn de publisher en de workflows geschreven (commits 11:42 en 15:58 UTC), niet uitgevoerd. |
| Deze sessie (10 december) | eigen handelingen | Geen contact met Meta. Wel GitHub-API (alleen lezen) en een privépagina op claude.ai. |
| Logboek app-sessie "SameDay App" | – | Niet doorzocht. Laatst gevraagd: een Gmail-account voor SameDay aanmaken (handmatig, door de eigenaar). |

## 3. Wat de logs **niet** laten zien

Dit kan alleen de eigenaar of Meta zelf vaststellen:

- wat er handmatig in Facebook, Instagram, Meta Business Suite of Ads Manager is gedaan, en vanaf welke apparaten, netwerken of VPN;
- de reden die Meta noemt in Accountkwaliteit (Account Quality) of Business Support Home;
- of er andere apps, tools of diensten aan de accounts gekoppeld zijn (te zien onder Instellingen → Apps en websites, en Bedrijfsinstellingen → Integraties);
- of er een token is aangemaakt en in GitHub is opgeslagen. Ook dan is hij volgens de Actions-logs nooit gebruikt.

## 4. Mogelijke aanleidingen (niet bewezen)

Deze punten volgen uit de tijdlijn, niet uit bewijs van een overtreding:

1. **Veel nieuwe accounts en objecten kort na elkaar:** op 9 december zijn een Instagram-account, een ontwikkelaarsaccount, een app en een bedrijfsportfolio ingericht, en mogelijk een advertentieaccount. Het is onbekend of Meta dit patroon meeweegt.
2. **Een ontwikkelaarsapp gekoppeld aan het bedrijfsportfolio van het advertentieaccount:** de app heet "SameDay Publisher" en staat in ontwikkelmodus. Volgens de logs heeft de app nooit een API-aanroep gedaan.
3. **Handmatige handelingen buiten deze logs:** zie §3.

Voor geautomatiseerde activiteit vanuit deze repository of van Claude naar Meta is **geen bewijs gevonden**. Het deel van het logboek dat niet is doorzocht (§2) is een open punt.

## 5. Open punten

- [ ] Eigenaar: de reden van Meta in Accountkwaliteit noteren (zonder persoonlijke gegevens of geheimen).
- [ ] Eigenaar: gekoppelde apps en integraties controleren en onbekende verwijderen.
- [ ] Claude: op verzoek het resterende sessielogboek (9 december, 08:24–18:32 UTC) doorzoeken op contact met Meta.
- [ ] Meta-stop pas opheffen na een uitdrukkelijk besluit van de eigenaar, en daarna eerst de toets in `strategie/AUTOMATISERING.md` §11.

## Aanvulling 11 december 2026 (schermafbeeldingen van de eigenaar)

- **Bedrijfsportfolio "SameDay", sectie "Gegevensbronnen":** de app *SameDay Publisher* staat er met de status "Geen problemen met gegevensbron" over de afgelopen 30 dagen.
  - Dit wijst er niet op dat Meta de app zelf als probleem ziet. Het bewijst niet wat de oorzaak van de beperking was.
- **Sectie "Beperkingen voor adverteren":** de lijst met beperkte advertentieaccounts of pagina's viel buiten de schermafbeelding. Nog niet bekeken: welk account, welke reden en welke status.
- **Besluit:** de Meta-stop blijft van kracht tot de eigenaar hem uitdrukkelijk opheft.
- **Uitkomst (11 december 2026, 21:21, melding in de Meta-app):** "Beperking bedrijfsportfolio – SameDay: Access reinstated."
  - Meta: "We hebben de toegang van het bedrijf tot adverteren hersteld. De advertenties, advertentieaccounts en andere getroffen advertentiemiddelen worden teruggezet naar de eerdere status. Onze excuses voor het ongemak."
  - Meta noemt geen oorzaak. De excuses wijzen erop dat Meta de beperking na beoordeling niet terecht vond. Bewezen is dat niet.
  - De Meta-stop (`content/meta-freeze.json`) blijft staan tot de eigenaar hem uitdrukkelijk opheft in het gesprek.

## Meta-stop opgeheven (11 december 2026)

- **Besluit eigenaar in het gesprek:** "Oke letsgo. Nu automatiseren?", na de melding "Access reinstated". `content/meta-freeze.json` is verwijderd.
- **Wat er automatisch mag:** alleen goedgekeurde carrousels, één per dag, via de Instagram API with Instagram Login (Content Publishing), vanuit GitHub Actions. Reels en Stories blijven handwerk.
- **Veiligheden die blijven:**
  - de noodstop staat aan tot de testpost;
  - `PUBLISHING_ENABLED` staat uit tot de eigenaar hem aanzet;
  - `META_ACTIVITY_ALLOWED` is de hoofdschakelaar voor alle Meta-workflows;
  - alleen goedgekeurde items worden geplaatst;
  - items die meer dan een dag te laat zijn, worden niet alsnog geplaatst.

### Toets volgens AUTOMATISERING.md §11

| # | Vraag | Uitkomst |
|---|-------|----------|
| 1 | Officieel endpoint, eigen app | Ja: `graph.instagram.com` (`/me/media`, `/me/media_publish`, `/me/content_publishing_limit`), app SameDay Publisher |
| 2 | Rechten bedoeld en toegekend | Ja, mits de eigenaar bij het koppelen alleen basis, content publiceren en inzichten toestaat. Te controleren bij het aanmaken van het token |
| 3 | Ruim binnen de limieten | Ja: 1 post per dag. Meta noemt 100 posts per 24 uur (oudere pagina's: 50; een carrousel telt als één). De publisher vraagt eerst `content_publishing_limit` op |
| 4 | Browser, scraping, onofficiële API of derde partij | Nee. Mediahost is de eigen GitHub Pages-repository |
| 5 | Nagebootste interactie | Nee: alleen plaatsen, geen volgen, liken, reageren of DM's |
| 6 | Wachtwoorden of cookies | Nee: een OAuth-toegangstoken als GitHub-geheim |
| 7 | Advertenties | Nee |
| 8 | Menselijke eindcontrole en noodstop | Ja: alles handmatig goedgekeurd; `/stop`, `PUBLISHING_ENABLED` en `META_ACTIVITY_ALLOWED` |
| 9 | Meta-stop opgeheven door de eigenaar | Ja, 11 december 2026 |
| 10 | Bronnen recent gelezen | Ja, 11 december 2026 (zoekresultaten over de Meta-documentatie; Meta-sites niet zelf geopend): Content Publishing (developers.facebook.com/docs/instagram-platform/content-publishing) en IG User Content Publishing Limit (developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit) |

**Conclusie:** alle antwoorden zijn zoals vereist. Volgende stap: de eigenaar richt token en GitHub in, daarna een proefrun en één testpost met toestemming.

## Wijziging: system-user token uit Unified Login (11 december 2026)

**Aanleiding.** In de Meta-app heet de Instagram-koppeling nu *API setup with Unified login*. Een token aanmaken vraagt daar om een configuratie. Die levert een *System-user access token* (SUAT) op, dat niet verloopt.

Het voorbeeld van Meta bevat standaard deze rechten: `ads_management`, `ads_read`, `instagram_manage_messages` en `instagram_manage_comments`. Die passen niet bij de besluiten van de eigenaar.

**Aanpassing.** De publisher kiest de API aan de hand van het token:

| Token | API | Paden |
|-------|-----|-------|
| Begint met `IG` | `graph.instagram.com` | `/me/...` |
| Andere tokens | `graph.facebook.com` | `/{IG_USER_ID}/...` |

- `IG_USER_ID` is een nieuwe variabele met het Instagram-account-ID. Dat ID is niet geheim.
- De workflow `social-token` slaat tokens over die niet met `IG` beginnen, want die verlopen niet. `SECRETS_PAT` is dan niet nodig.

### Toets volgens AUTOMATISERING.md §11

| # | Vraag | Uitkomst |
|---|-------|----------|
| 1 | Officieel endpoint, eigen app | Ja. Instagram Graph API op `graph.facebook.com`: `/{ig-user-id}/media`, `/media_publish` en `/content_publishing_limit` (officiële Meta-referentie). Het token komt uit de eigen app SameDay Publisher. |
| 2 | Rechten bedoeld en toegekend | Alleen `instagram_basic` en `instagram_content_publish`, eventueel aangevuld met `instagram_manage_insights`. **Niet:** `ads_management`, `ads_read`, `instagram_manage_messages` of `instagram_manage_comments`. Bij *Business assets* alleen het Instagram-account kiezen, geen advertentieaccount. Kan Meta de advertentierechten niet weglaten, dan maken we het token niet aan en kijken we opnieuw. |
| 3 | Ruim binnen de limieten | Ja. Ongewijzigd: één post per dag, en eerst wordt `content_publishing_limit` opgevraagd. |
| 4 | Browser, scraping, onofficiële API of derde partij | Nee. |
| 5 | Nagebootste interactie | Nee. Alleen plaatsen en statistieken lezen. |
| 6 | Wachtwoorden of cookies | Nee. Het token staat als GitHub-omgevingsgeheim. Het verloopt niet: bij misbruik trekt de eigenaar het in via Bedrijfsinstellingen → Systeemgebruikers. |
| 7 | Advertenties | Nee. Geen advertentierechten en geen advertentieaccount. |
| 8 | Menselijke eindcontrole en noodstop | Ja, ongewijzigd. |
| 9 | Meta-stop opgeheven | Ja, op 11 december 2026. |
| 10 | Bronnen | De Meta-referenties hieronder, gelezen via zoekresultaten op 11 december 2026. Over Unified Login zelf vond ik geen officiële Meta-documentatie. Wat daarover hierboven staat, komt uit ervaringen van andere ontwikkelaars (Postiz PR 5, MemeOS PR 1 en Peal PR 387 op GitHub) en is bij de eerste droge run en testpost te controleren. |

**Bronnen**
- [Content Publishing](https://developers.facebook.com/docs/instagram-platform/content-publishing/)
- [IG User Media Publish](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/media_publish)
- [IG User Content Publishing Limit](https://developers.facebook.com/docs/instagram-platform/instagram-graph-api/reference/ig-user/content_publishing_limit)

**Conclusie.** Dit voldoet aan de toets, mits de configuratie alleen de genoemde rechten krijgt en geen advertentieaccount. Akkoord van de eigenaar in het gesprek: "Ja, pas de publisher aan". Het aanzetten volgt pas na de droge run en de testpost.
