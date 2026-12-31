# Wijzigingen in huisstijl en functies

> Gedeeld logboek, nieuwste bovenaan.
> - De app-sessie voegt hier een regel toe bij elke wijziging aan de huisstijl of aan functies.
> - De Social Media Manager leest dit na elke `sync-brand.sh`.
>
> Format: `## JJJJ-MM-DD – onderwerp`, met daaronder **Wat** en **Gevolg voor social media**.

## 2026-12-31 – Family Flashback gebouwd (nog niet in een build)
- **Wat:** een zeldzame verrassing op Vandaag, onder de vraag van de dag: vijf herinneringen uit eigen antwoorden, met drie soorten vragen (wie zei dit, wat zei die persoon, is je antwoord veranderd) en als slot een gespreksvraag.
  - **Wanneer:** pas als er minstens 8 geschikte avonden van een halfjaar of ouder zijn; daarna minstens 120 tot 165 dagen ertussen. "Later" schuift het 14 dagen op. Geen melding.
  - **Nooit twee keer:** elke avond komt hooguit één keer langs. Wat het gezin weglaat, komt hier niet meer terug, maar blijft bij de herinneringen staan.
  - **Voorzichtig:** alleen de 307 gekozen vragen. Een avond valt af bij een mogelijk verdrietig woord (eenvoudige woordenlijst per taal, `src/content/questions/flashbackWords.ts`), een duim omlaag, of een antwoord dat iemand noemt die niet meer aan tafel zit. Bezoek en gearchiveerde gezinsleden komen niet voor. Met een kind onder de 6 zijn er geen geschreven keuzes.
  - **Opslag:** alleen welke avonden gebruikt zijn en wanneer, in de bestaande instellingen (`settings.flashback`), dus ook in de back-up. Antwoorden veranderen nooit en er gaat niets naar buiten.
  - Bestaande huisstijl; geen nieuwe pictogrammen of kleuren. Schakelaar in Instellingen bij de vraagdagen.
- **Gevolg voor social media:** nog niet noemen, tot de versie met Family Flashback in de winkel staat.

## 2026-12-31 – Vragen gekozen voor Family Flashback (nog niet zichtbaar)
- **Wat:** alle 1000 vragen zijn één voor één gelezen. 307 vragen mogen later in Family Flashback, in drie soorten: voorkeuren en wensen, fantasie en keuzes, en luchtige dingen van vroeger. Alles over verdriet, zorgen, ruzie, verlies of een ander aan tafel blijft eruit. Lijst: `src/content/questions/flashback.ts`. Er is geen vraag gewijzigd en in de app verandert nog niets.
- **Terugblikwaarde:** 744 van de 1000 vragen zijn interessant om na een halfjaar of een jaar terug te lezen (doel was 70%).
- **Gevolg voor social media:** geen. Family Flashback bestaat nog niet; noem het niet.

## 2026-12-31 – Gegevens beter beschermd, geen onderbroken gesprekken (nog niet in een build)
- **Wat:** voorbereiding van de volgende versie, met tests in `tests/dataSafety.test.mts`.
  - **Openen lukt niet:** de app toont dan "Jullie gegevens gaan nu niet open" met opnieuw proberen, een back-up terugzetten of (na bevestiging) opnieuw beginnen. Eerst verscheen het welkomstscherm, en wie daar begon, overschreef de bestaande gegevens.
  - **Bewaren lukt niet:** de app probeert het nog eens met alles wat bekend is en meldt het als dat ook niet lukt. Eerst kon een antwoord zonder melding verloren gaan.
  - **Sleutel:** zolang er versleutelde gegevens zijn, maakt de app nooit een nieuwe sleutel.
  - **Jarenlang gebruik:** lange gegevens worden in delen bewaard. Android kan één waarde boven ongeveer 2 MB niet teruglezen. De totale ruimte op Android gaat van 6 naar 64 MB (`plugins/withRoomForMemories.js`, alleen in een nieuwe build).
  - **Begonnen gesprekken** worden niet meer door het abonnementsscherm onderbroken, ook niet om middernacht of als de proef net afloopt.
  - **Vangnet:** loopt een scherm vast, dan verschijnt een rustige melding met "Probeer opnieuw" in plaats van een wit scherm.
  - **Starten op Android 14 en nieuwer:** een geheugencontrole van Android zelf kon de app bij het openen laten stoppen (volgens Google actief bij ongeveer 1% van de starts). Die staat nu uit (`plugins/withoutGwpAsan.js`).
  - **Inspreken** stopt vanzelf zodra SameDay naar de achtergrond gaat.
  - Expo-onderdelen bijgewerkt binnen SDK 58.
- **Gevolg voor social media:** geen.

## 2026-12-31 – Code inwisselen en betrouwbaarder abonnementsscherm (nog niet in een build)
- **Wat:** op het abonnementsscherm staat "Heb je een code?". Die opent het eigen inwisselscherm van Apple of Google; de app controleert zelf geen codes.
  - Een code of aankoop buiten de app wordt afgerond zodra de app weer op de voorgrond komt, niet pas bij de volgende koude start. Google betaalt een niet-bevestigde aankoop na drie dagen terug.
  - Het scherm toont alleen nog de prijs van de winkel zelf, nooit een vast bedrag in euro's. Zonder antwoord van de winkel verwijst het naar het betaalscherm.
  - De koopknop blijft niet meer bezig als de App Store alleen een oude, afgelopen periode doorgeeft.
  - Na het afsluiten is er een knop rechtstreeks naar het gesprek van vandaag. iPhone toont ook wanneer de periode eindigt en wat het daarna kost.
  - Nog niet op een toestel of met een echte code getest.
- **Gevolg voor social media:** Founding Families pas aankondigen als de eigenaar de codes heeft aangemaakt en de start heeft goedgekeurd.

## 2026-12-28 – Wat we over de lancering mogen zeggen
- **Wat:** `docs/APP-FUNCTIONALITEITEN.md` bijgewerkt: iPhone 1.0.1 is live buiten de EU, Nederland en de rest van de EU nog niet, Android alleen in een gesloten test. Bovenaan staat nu een tabel met wat we wel en niet mogen zeggen over prijs, proef en beschikbaarheid.
- **Gevolg voor social media:** volg die tabel. De App Store-link mag, zolang duidelijk is dat SameDay nog niet in de EU en op Android te krijgen is.

## 2026-12-28 – Winkelpagina voor de volgende versie
- **Wat:** nieuwe ondertitel (Engels en Nederlands), zoekwoorden, teksten en schermafbeeldingen met een korte zin erboven, met akkoord van de eigenaar. De naam blijft SameDay. Pas in te vullen met de eerstvolgende versie na 1.0.1. Teksten: `docs/APP-STORE.md` §3 en `docs/GOOGLE-PLAY.md` §3; afbeeldingen: `store/`.
- **Gevolg voor social media:** geen, tot die versie in de winkel staat.

## 2026-12-28 – Vragen beter gespreid en contactknop (nog niet in een build)
- **Wat:** controle van de vragenbibliotheek, terugblikken en eerste stappen. Alle 1000 vragen zijn uniek; er is geen vraag of tekst van een vraag gewijzigd. Wel verandert wanneer een vraag komt:
  - **Jonge kinderen:** met een kind van 3 kwamen vragen al na 68 dagen terug (voor een driejarige zijn er 83 vragen), met een kind van 4 na ongeveer 8 maanden. Nu doen dan nieuwe vragen voor net iets oudere kinderen mee (hooguit 3 jaar ouder).
  - **Gelijkende vragen** (bijvoorbeeld drie vragen over superkrachten) komen niet meer binnen 45 dagen na elkaar, zolang er iets anders is.
  - **"Dit jaar", "volgend jaar", "dit weekend" en "vanochtend":** 13 vragen komen alleen nog op een passend moment.
  - **De eerste avond** begint met een van 8 makkelijke, warme vragen. Ook "Andere vraag" kiest daar die avond uit.
  - **Terugblikken:** voor nieuwe gezinnen staat "Vragen komen terug" op een halfjaar in plaats van een jaar. Bestaande gezinnen houden hun instelling.
  - **Instellingen:** onderaan een knop om ons te mailen. "Prototype" bij het versienummer is weg. De schakelaar "Help de vragen verbeteren" staat er alleen nog als er echt iets verstuurd kan worden.
  - De regels staan in `src/content/questions/planning.ts`.
- **Gevolg voor social media:** pas na de volgende versie: een vraag kan vanaf een halfjaar terugkomen. Het aantal blijft 1000 vragen.

## 2026-12-25 – Wit scherm na het eerste antwoord opgelost
- **Wat:** bij het wisselen van de beurt kon de app stoppen (wit scherm op Android, app sluit op iPhone). De rand om de persoon die aan de beurt is, kreeg soms een kleur met een getal als `6.6e-8`; de animatiebibliotheek weigert dat. Zulke waarden lopen nu altijd via `src/theme/animatedValue.ts`, met een test die dat bewaakt. Aan het uiterlijk verandert niets; gegeven antwoorden bleven bewaard. Zat in alle versies tot en met iOS build 8 en Android versionCode 23.
- **Ook nieuw:** `tests/device/`, een proef die het eerste gesprek herhaaldelijk naspeelt op een Android-emulator (GitHub Actions) en een iPhone-simulator (EAS-profiel `toestelproef`). Geen van beide publiceert iets.
- **Gevolg voor social media:** geen.

## 2026-12-24 – Versie 1.0.1: privacyverklaring en voorwaarden 1.6
- **Wat:** door de eigenaar goedgekeurde teksten in 8 talen. Ze gelden nu voor iPhone en Android in plaats van de "gesloten Android-bèta", noemen het gratis eerste gesprek, het abonnement via beide winkels en het beoordelingsverzoek. Het label "Concept" is weg; de teksten zijn niet door een jurist gecontroleerd. Bestaande gebruikers geven opnieuw akkoord. Online pas na samenvoegen in `main`.
- **Gevolg voor social media:** noem de teksten nergens "juridisch goedgekeurd".

## 2026-12-24 – Abonnement ook op Android (gebouwd, nog niet getest)
- **Wat:** besluit eigenaar: Android start meteen met abonnement, net als iPhone: 14 dagen gratis, daarna € 3,99 per maand, via Google Play. Wie de proef al had, ziet de gewone prijs. De gesloten test blijft gratis (EAS-profiel `playtest`).
- **Gevolg voor social media:** nog niets over zeggen; Android is nog niet openbaar.

## 2026-12-24 – Betrouwbaarder abonnement en meldingen (nog niet in een build)
- **Wat:** reparaties voor de eerstvolgende update; niets nieuws om te zien, op één punt na.
  - Wie de gratis proef al heeft gebruikt, ziet op het abonnementsscherm "Abonneer" en de prijs, niet meer "Probeer 14 dagen gratis".
  - Een abonnee wordt niet meer buitengesloten als de klok van de telefoon ooit te ver vooruit stond.
  - Een oude, afgelopen periode die Apple opnieuw doorgeeft, telt niet meer als mislukte aankoop.
  - Meldingen worden niet meer gewist zolang de App Store nog niet heeft geantwoord, en kunnen niet meer dubbel worden ingepland.
  - Nieuw: `docs/RELEASE.md`, hoe een update veilig wordt uitgebracht.
- **Gevolg voor social media:** geen.

## 2026-12-20 – iPhone-app ingediend bij Apple
- **Wat:** versie 1.0 (build 7) met abonnement is ter beoordeling ingediend. Na goedkeuring kiest de eigenaar zelf het moment van uitbrengen.
- **Gevolg voor social media:** nog niets aankondigen en geen downloadlink gebruiken tot de app echt in de App Store staat (`src/config/links.ts`).

## 2026-12-20 – Bolletje op het app-icoon (gebouwd, nog niet op een toestel getest)
- **Wat:** een rode 1 op het app-icoon die meekomt met de melding van die dag en verdwijnt zodra de vraag van vandaag begonnen is. Nooit meer dan 1, geen extra meldingen. Standaard aan, uit te zetten onder Instellingen → Meldingen. iPhone vraagt nu ook om badge-toestemming; op Android afhankelijk van de launcher.
- **Gevolg voor social media:** geen; nog niet op een echt toestel getest.

## 2026-12-20 – Warme meldingen af en toe (gebouwd, nog niet op een toestel getest)
- **Wat:** het meldingensysteem is uitgebreid volgens "less is more":
  - Terugblikmeldingen op dagen dat een vraag terugkomt; mijlpaalmeldingen bij 10, 25, 50, 100, 250, 365, 500, 750, 1000 en daarna elke 500 gedeelde momenten; jubileummeldingen na een halfjaar, een jaar en elk volgend jaar sinds het eerste gesprek; één berichtje na 30 en na 90 dagen zonder gesprek.
  - Een bijzondere melding vervangt de gewone herinnering. Hooguit één gespreksmelding per dag, bijzondere meldingen hooguit twee per maand en minstens 7 dagen uit elkaar. Dagelijkse herinneringen bouwen af bij langdurig niet gebruiken en komen terug zodra het gezin weer praat.
  - Instellingen → Meldingen: vier schakelaars (dagelijkse vraag, terugblikken, mijlpalen en jubilea, na een stille periode), standaard aan.
  - Nieuwe mijlpalen (250, 365, 500, 750, 1000 momenten, elk jaar) ook onder Mijn gezin, met een klein sterretje bij de grotere. Jubilea tellen nu vanaf het eerste gedeelde moment.
  - Alles lokaal op het toestel, zonder namen of antwoorden op het vergrendelscherm. Teksten in 8 talen.
- **Gevolg voor social media:** nog niet noemen; de meldingen zijn niet op een echt toestel getest.

## 2026-12-20 – Abonnement minder prominent, eerste gesprek gratis
- **Wat:** op verzoek van de eigenaar staat er geen abonnementskaart meer op Vandaag; het abonnement is te vinden in Instellingen. Het eerste gesprek is gratis: een gezin doet eerst één avond helemaal (vraag, antwoorden, hoogtepunten van die dag). Pas daarna opent "Begin het gesprek", hoogtepunten of een avond toevoegen het abonnementsscherm, waar je de gratis proef van Apple start.
- **Gevolg voor social media:** geen.

## 2026-12-19 – Eerste iPhone-build en fototoestemming
- **Wat:** eerste iOS-build (1.0.0, build 1) gemaakt en naar App Store Connect gestuurd. Apple weigerde hem omdat een tekst voor de fotobibliotheek ontbrak (ITMS-90683; een onderdeel van expo-file-system verwijst ernaar). Toegevoegd in 8 talen: SameDay leest geen foto's; de toestemming wordt alleen gebruikt als je een gedeelde kaart als afbeelding bewaart. Nieuwe build volgt.
## 2026-12-20 – Vragen om een beoordeling in de winkel
- **Wat:** na minstens vijf afgeronde dagvragen vraagt SameDay soms rustig om een beoordeling, met het eigen venster van de App Store of Google Play (expo-store-review). Alleen nadat het gezin na een opgeslagen gesprek terug is op Vandaag; hooguit drie keer per jaar, minstens 90 dagen ertussen. Nieuw in Instellingen: "Beoordeel SameDay" (8 talen), dat de winkelpagina opent. Op iPhone verschijnt die regel pas als het Apple ID van de app bekend is. Nog niet in een build.
- **Gevolg voor social media:** geen. Niet om beoordelingen vragen in ruil voor iets.

## 2026-12-20 – Gezinslid toevoegen: rol alleen bij volwassenen
- **Wat:** bij een gezinslid toevoegen of bewerken staat de keuze Kind of Ouder niet meer altijd onder de leeftijd. Kind (t/m 12) en Tiener tellen vanzelf als kind. Alleen bij Volwassene verschijnt eronder "Ouder" of "Volwassen kind" (nieuwe tekst in 8 talen); bij een nieuw gezinslid staat Ouder vooraf gekozen. Nog niet in een build.
- **Gevolg voor social media:** geen.

## 2026-12-20 – Microfoon klein in het antwoordveld
- **Wat:** de microfoon voor inspreken is geen grote ronde knop onder het antwoordveld meer, maar een klein, rustig pictogram rechtsonder in het veld zelf (grijs; terracotta zolang hij luistert). Meldingen zoals "Luistert…" staan links ernaast in het veld. Nog niet in een build; komt mee in de volgende.
- **Gevolg voor social media:** geen.

## 2026-12-19 – Abonnement op iPhone (gebouwd, nog niet getest)
- **Wat:** besluit eigenaar: de iPhone-app komt meteen met abonnement, € 3,99 per maand, met de gratis proef van Apple van 14 dagen (niet meer de eigen proef). Gebouwd met expo-iap (StoreKit, op het toestel, geen server):
  - Abonnementsscherm met wat erin zit, prijs, proef, automatische verlenging, hoe je opzegt, links naar voorwaarden en privacyverklaring, "Aankopen herstellen" en "Abonnement beheren".
  - Zonder abonnement opent "Begin het gesprek", hoogtepunten of een avond toevoegen het abonnementsscherm. Herinneringen blijven altijd te bekijken, exporteren, back-uppen en verwijderen. Op Vandaag een rustige kaart; in Instellingen een regel "Abonnement".
  - Alleen in de productiebuild voor iPhone. Android, de web-preview en de bèta blijven gratis.
  - Voorwaarden en privacyverklaring versie 1.5 (concept): kopje "Abonnement op iPhone" en wat er bij een abonnement met gegevens gebeurt. Alles in 8 talen.
- **Gevolg voor social media:** nog niets over het abonnement of de prijs zeggen. Het is niet getest en nog niet goedgekeurd door Apple; `docs/APP-FUNCTIONALITEITEN.md` noemt het niet als beschikbaar.

## 2026-12-19 – Voorbereiding App Store en privacyverklaring 1.4
- **Wat:** alles klaargezet voor de eerste aanvraag bij Apple (`docs/APP-STORE.md`): iOS-privacy-manifest in `app.json`, winkelteksten in 8 talen, privacylabel, leeftijdsclassificatie, exportvragen en een stappenplan voor de eigenaar. Nieuwe iPhone-schermafbeeldingen (1206×2622, nl en en) in `store/app-store/`, gemaakt met `scripts/store/app-store.cjs`. Privacyverklaring versie 1.4 (concept): nieuw kopje "App Store en TestFlight", Apple bij de ontvangers en bewaartermijnen, en een zin over iPhone-back-ups. Bestaande gebruikers zien de kaart om opnieuw akkoord te geven. Nog geen iOS-build en nog niet ingediend.
- **Gevolg voor social media:** nog niets aankondigen. SameDay staat nog niet in de App Store en er is geen downloadlink.

## 2026-12-17 – Inspreken: taal downloaden in plaats van verdwijnen
- **Wat:** bij de eerste test op een Android-telefoon verdween de microfoon na een tik, zonder tekst. Oorzaak: de taal stond niet offline op de telefoon. Nu blijft de microfoon staan, vraagt de app de telefoon om de taal te downloaden en meldt dat ("wordt op je telefoon gezet", "staat klaar", of hoe je hem er zelf op zet). Andere fouten tonen de foutcode klein achter de melding. Teksten in alle 8 talen. De herkenningstaal past zich aan wat de telefoon heeft: een Engelstalig gezin in Nederland luistert in en-GB, een Vlaams gezin in nl-BE; nooit in een andere taal. Op iPhone geeft een ontbrekende taal niet meer de melding "geen toestemming". In app-bundel versionCode 18 (16 is vervangen, 17 mislukt).
- **Gevolg voor social media:** geen; inspreken is nog niet op echte toestellen bevestigd, dus nog niet aanprijzen.

## 2026-12-17 – Microfoon optioneel voor Google Play
- **Wat:** de app vraagt de microfoon voor inspreken, maar die is nu als optioneel gemarkeerd. Toestellen zonder microfoon kunnen SameDay daardoor gewoon installeren en updaten; het inspreek-knopje is daar niet te zien. In de app-bundel versionCode 15, nog niet geüpload.
- **Gevolg voor social media:** geen.

## 2026-12-17 – Uitleg bij hoogtepunten korter
- **Wat:** in de nieuwe app-bundel voor Google Play (versionCode 14, nog niet geüpload). Het uitlegballonnetje bij hoogtepunten zegt nu alleen "Los van de vraag kan iedereen hier het mooiste moment van de dag opschrijven." De namen en "Helemaal vrijblijvend" zijn weggelaten, in alle 8 talen.
- **Gevolg voor social media:** geen.

## 2026-12-17 – Nieuwe onboarding, uitleg in kleine stukjes en antwoorden inspreken
- **Wat:**
  - **Welkom:** na het akkoord met de voorwaarden eerst een kort, warm welkom over waarom SameDay bestaat. Daarna vier stappen: gezin, herinnering, taal en feestdagen, en "Het mooiste komt later".
  - **Herinnering in de eerste stappen:** staat daar al aan om 18:00, met tijd en vraagdagen. Pas na "Ja, herinner ons" vraagt de telefoon om toestemming. "Zonder herinnering verder" laat hem uit.
  - **"Het mooiste komt later":** een duidelijk fictief voorbeeld van twee antwoorden op dezelfde vraag, een jaar uit elkaar. Alleen op het scherm, nooit bewaard, telt nergens mee.
  - **Uitleg in kleine stukjes:** één onderdeel licht op met een ballonnetje (de vraag, inspreken, hoogtepunten, herinneringen, de eerste echte terugblik). Persoonlijk, met de namen van het gezin. "Sla dit over" of "Alle uitleg stoppen".
  - **De eerste echte terugblik** (na een halfjaar of een jaar) krijgt eenmalig een warme ring, een hartje dat zich tekent en een persoonlijke boodschap.
  - **Instellingen → Uitleg:** alles opnieuw bekijken of één onderdeel.
  - **Antwoord inspreken:** microfoonknop bij het antwoord. Het toestel zet het om in tekst; geen geluid bewaard, geen online dienst. Alleen als het toestel dat op het toestel zelf kan.
  - Bestaande gebruikers zien de uitleg niet vanzelf; hun instellingen blijven staan.
  - Privacyverklaring en voorwaarden: versie 1.3 (concept), met een kopje over inspreken. Bestaande gebruikers zien een kaart om opnieuw akkoord te geven.
  - Alles in 8 talen. Geen nieuwe kleuren, lettertypen, pictogrammen of doodles.
  - Nog niet op echte toestellen getest en nog niet in een build.
- **Gevolg voor social media:** nog niets aankondigen. Zodra dit in een build zit en op toestellen getest is, mag je zeggen dat SameDay je stap voor stap op weg helpt en dat je een antwoord kunt inspreken. Gebruik dan alleen het fictieve voorbeeld uit de app, geen gezinsgegevens. Doe geen claims over offline werken tot dat op toestellen bevestigd is.

## 2026-12-17 – Slimmere dagelijkse herinnering
- **Wat:** de herinnering op vraagdagen is slimmer geworden.
  - Hooguit één melding per dag, op het gekozen tijdstip.
  - Geen melding meer zodra jullie aan de vraag van vandaag zijn begonnen.
  - 32 wisselende teksten per taal (8 talen), zonder schuldgevoel, reeksen of namen. Twee dagen achter elkaar nooit dezelfde tekst.
  - Een tik op de melding opent de vraag van vandaag.
  - De meldingen worden twee weken vooruit gepland en opnieuw gepland bij elke keer dat de app opent. Wie de app twee weken niet opent, krijgt daarna vanzelf geen meldingen meer.
  - Nog steeds alleen lokale meldingen van het toestel zelf; er gaat niets naar een server.
  - De uitleg in Instellingen is aangepast (8 talen).
  - Standaard aan om 18:00 voor nieuwe gezinnen komt pas met de nieuwe onboarding (wacht op goedkeuring). Bestaande keuzes blijven staan.
- **Gevolg voor social media:** je mag zeggen dat SameDay hooguit één rustige herinnering per dag stuurt en stopt zodra je begonnen bent. Zeg nog niet dat de herinnering standaard aan staat.

## 2026-12-17 – Momenten van het jaar en schooldagen
- **Wat:** een aparte bibliotheek met vragen voor bijzondere momenten. Die telt niet mee in de 1000 gewone vragen.
  - **Nieuwe categorie "Momenten van het jaar"** (aan of uit te zetten in Instellingen):
    - een vraag op de eerste dag van elk seizoen, volgens het halfrond van het gekozen land;
    - een kwartaalterugblik op 31 maart, 30 juni en 30 september;
    - in totaal 22 vragen die per jaar wisselen.
  - **Begin en einde van het schooljaar** zijn nieuwe soorten bijzondere dagen. Het gezin voegt ze zelf toe, omdat de data per regio verschillen. Daarvoor zijn 10 vragen.
  - Feestdagen en bijzondere dagen van het gezin gaan voor op momenten.
  - Bestaande gezinnen krijgen de nieuwe categorie eenmalig aan. Andere keuzes blijven staan.
  - Alle teksten in 8 talen. Geen nieuwe pictogrammen nodig.
- **Gevolg voor social media:** de seizoens- en kwartaalvragen (`m-…` in `docs/content/questions.json`) en de schoolvragen (`q-school-…`) zijn bruikbaar, bijvoorbeeld rond het begin van de lente of het nieuwe schooljaar. Het totaal blijft "1000 vragen", plus vragen voor feestdagen en momenten.

## 2026-12-17 – Terugblikken: vast ritme
- **Wat:** hoe vaak een eerder beantwoorde vraag terugkomt, is aangepast (met akkoord van de eigenaar).
  - Het eerste halfjaar van gebruik krijgt een gezin alleen nieuwe vragen.
  - Daarna is ongeveer 1 op de 7 vraagdagen een terugblik, vanaf ongeveer een jaar gebruik 1 op de 4.
  - Er komen nooit twee terugblikken achter elkaar.
  - De vraag van precies een jaar geleden komt alleen nog op zo'n terugblikdag terug; eerder kwam die bij dagelijks gebruik elke dag.
  - De instelling "Vragen komen terug" (halfjaar of jaar) blijft de minimale wachttijd.
  - De bevestiging na het opslaan zegt nu "Over een jaar of later komt deze vraag nog eens terug" (8 talen).
  - Ook de uitleg bij "Vragen komen terug" in Instellingen en de tekst bij "Toen en nu" (als een vraag pas één keer is gesteld) zijn hierop aangepast, in alle 8 talen.
- **Gevolg voor social media:** zeg niet dat een vraag "precies na een jaar" terugkomt. Wel: "Na een halfjaar of jaar komt een vraag soms terug, zodat je ziet wat er veranderd is."

## 2026-12-17 – Vragenbibliotheek: 1000 vragen
- **Wat:** de vragenbibliotheek is in batches uitgebreid naar **1000 gewone vragen**, in alle 8 talen, met vervolgvragen en waar nodig een eenvoudiger versie voor jonge kinderen. Daarnaast zijn er 26 vragen voor feestdagen en bijzondere momenten; die tellen niet mee.
  - Bestaande vragen en ID's blijven ongewijzigd.
  - Per categorie: herinneringen 96, gevoelens 83, elkaar kennen 83, stellingen 81, dilemma's 80, waarden 78, fantasie 76, het gezin 73, dankbaarheid 69, dromen 65, de toekomst 58, humor 55, de wereld 52, favorieten 51.
  - Elke batch is gecontroleerd op dubbele en te gelijkende vragen; zulke kandidaten zijn geschrapt.
  - De bronnen die als inspiratie dienden staan in `docs/VRAGEN-INSPIRATIE.md`. Er is niets letterlijk overgenomen.
  - `docs/content/questions.json` en `docs/VRAGENBIBLIOTHEEK.md` zijn opnieuw gegenereerd.
- **Gevolg voor social media:** er zijn veel meer vragen om uit te kiezen, uit `docs/content/questions.json`. Je mag nu zeggen dat SameDay "1000 vragen" heeft (gewone vragen, zonder de feestdagen).

## 2026-12-14 – Nieuw lettertype: Lora in plaats van Fraunces
- **Wat:** titels, vragen en citaten staan nu in **Lora** (500 Medium voor titels en vragen, 600 SemiBold vet, 400 Italic voor citaten). Fraunces had een eigenzinnige f en j; Lora is warm maar rustiger. Inter voor gewone tekst blijft. Het logo verandert niet: het woordmerk blijft Fraunces, als vaste paden. Bijgewerkt: `brand/tokens.json` en `brand/tokens.css` (`--sd-font-display: 'Lora'`), de website (`site/fonts/lora-600.ttf`), de winkelafbeeldingen en de licenties. Keuze van de eigenaar.
- **Gevolg voor social media:** **gebruik vanaf nu Lora** voor koppen, vragen en citaten (uit `brand/tokens.json` → `fonts`). Pas je sjablonen aan; de workflow haalt het pakket `@expo-google-fonts/lora` nu ook op. Bestaande posts hoeven niet opnieuw.

## 2026-12-14 – Voorbeeldgezin uit de app
- **Wat:** de knop "Bekijk het voorbeeldgezin" op het welkomstscherm en "Voorbeeldgezin opnieuw laden" in de instellingen zijn weg. Wie erop tikte, kwam er niet makkelijk weer uit. Het fictieve gezin blijft bestaan voor tests, winkelafbeeldingen en de ontwikkelversie. Bij gasten kun je nu meerdere namen achter elkaar invullen: het veld blijft open na "Toevoegen". Op verzoek van de eigenaar.
- **Gevolg voor social media:** noem het voorbeeldgezin niet meer als functie.

## 2026-12-14 – Gast aan tafel
- **Wat:** onder de spreekvolgorde staat nu een klein, rustig linkje "Gast toevoegen". Je vult alleen een naam in. De gast doet die ene avond mee, als laatste in de beurt, en wordt niet aan het gezin toegevoegd. Een gast krijgt geen leeftijd en geen hoogtepunt. Het antwoord staat bij die avond in de herinneringen, het gesprek van vandaag en de export, en is later aan te passen. Weghalen kan vóór het gesprek door op de gast te tikken. Nieuwe teksten in 8 talen (`answer.guest`, `answer.addGuest`, `answer.removeGuest`, `answer.guestPlaceholder`, `answer.guestAdd`, `answer.guestHint`). Op verzoek van de eigenaar.
- **Gevolg voor social media:** je mag noemen dat er ook een gast kan aanschuiven, bijvoorbeeld opa, oma of een vriendje. Gebruik geen echte namen.

## 2026-12-13 – Gesprek van vandaag terugzien
- **Wat:** na het beantwoorden opent "Bekijk het gesprek van vandaag" een scherm met de antwoorden van vandaag, in de volgorde waarin jullie aan de beurt waren. Voorheen zag je bij een vraag die voor het eerst werd gesteld alleen de melding dat de vraag nog maar één keer was gesteld. Is de vraag al eerder gesteld, dan zie je zoals altijd toen en nu naast elkaar. Wie nog niets invulde, staat erbij met "Nog niets ingevuld · Alsnog invullen". Dat opent het bewerkscherm met de cursor meteen in het vak van die persoon. Een klein potloodje opent hetzelfde scherm om antwoorden aan te passen. Bij toen-en-nu staat daarvoor een link "Antwoorden aanpassen of aanvullen". Nieuwe teksten in 8 talen (`compare.tonightTitle`, `compare.firstTime`, `compare.notAnswered`, `compare.addNow`). Op verzoek van de eigenaar.
- **Gevolg voor social media:** je mag noemen dat je de antwoorden van de avond direct terugziet.

## 2026-12-13 – Geen leeftijden meer bij de vraag van de dag
- **Wat:** in de spreekvolgorde van de vraag van de dag staan alleen nog namen, zonder "5 jr" of "tiener". De leeftijd vul je nog steeds in bij het gezin. De app gebruikt die om vragen en vervolgvragen af te stemmen, en toont hem bij *Mijn gezin*, in herinneringen (de leeftijd van toen) en bij de jaarlijkse leeftijdscheck. Op verzoek van de eigenaar.
- **Builds:** APK `fb7d08f0` en AAB `73ead66a` (versionCode 5) bevatten deze wijziging en de overgangen.
- **Gevolg voor social media:** schermopnames van de vraag van de dag tonen geen leeftijden meer.

## 2026-12-13 – Overgangen en kleine animaties; geen glinsters meer
- **Wat:** de app beweegt op een paar vaste momenten, rustig en kort. Wie op het toestel "Beweging verminderen" aanzet, ziet geen van deze animaties.
  - **Vraag van vandaag:** bij "Andere vraag" draait de kaart om als een speelkaart.
  - **Aan tafel:** de gezinsleden zitten rond een ronde tafel met een hartje in het midden (zoals het logo). Wie aan de beurt is, wordt iets groter en krijgt een terracotta rand. Wie heeft geantwoord, krijgt een vinkje.
  - **Klaar:** als iedereen heeft geantwoord, geeft de telefoon een kort tikje (niet op het web), verschijnt het vinkje met een zachte groei en tekent het hartjespad zich.
  - **Een jaar geleden:** de oude antwoorden draaien één voor één om, en het hartjespad onderaan tekent zich.
  - **Jaaroverzicht:** de getallen in de tegels tellen op vanaf 0.
  - **Mijlpaal:** het hartjespad tekent zich van links naar rechts.
  - **Favoriet:** een hartje veert even op als je het aanzet.
  - **Tabbalk:** het donkere vlak glijdt naar het gekozen tabblad.
  - **Schermen:** inhoud glijdt bij het openen een paar pixels omhoog terwijl die verschijnt (voorheen alleen een fade).
  - **Glinsters vervangen:** de glinster-pictogrammen en -doodles zijn uit de schermen gehaald. Hoogtepunten tonen nu het tafel-met-kaarsjes-pictogram, mijlpalen een vlaggetje, de kindvriendelijke versie van een vraag een spruitje en de licenties een info-pictogram. De glinster-pictogrammen blijven wel in de Brand Kit staan.
  - **Builds:** APK `4d8b2f02` om te testen en AAB `98e0c105` (versionCode 4) voor de gesloten test in Google Play, met dezelfde rechten als eerst.
  - **Winkelafbeeldingen:** de Google Play-afbeeldingen in `store/google-play/` zijn opnieuw gemaakt.
  - **Aanleiding:** de reactie dat de app "te veel op AI lijkt". De eigenaar koos deze ideeën na proeffilmpjes. De kleuren, de tegels en de vraagkaart blijven zoals ze waren.
- **Gevolg voor social media:**
  - Schermopnames van de app laten nu de tafel en de nieuwe pictogrammen zien.
  - Gebruik liever geen glinsters meer als versiering bij de app. Ze staan nog in de Brand Kit, maar de app gebruikt ze niet meer in beeld.
  - Kleuren, lettertypen en logo zijn niet veranderd.

## 2026-12-12 – Knop "Kopieer code" bij de herstelcode
- **Wat:** op *Back-up maken* staat boven de mailknop "Kopieer code". De code gaat gemarkeerd als gevoelig naar het klembord (Android 13+: niet in de klembordvoorvertoning en een signaal aan toetsenborden om hem niet te tonen; iOS: alleen op dit toestel, na 10 minuten gewist). Nieuw onderdeel: `expo-clipboard` (MIT). Aanleiding: bij de telefoontest raakte een testback-up onbruikbaar omdat de code niet was bewaard.
- **Gevolg voor social media:** geen.

## 2026-12-12 – Back-up maken en terugzetten ongeveer twee keer zo snel
- **Wat:** de sleutelberekening van de back-up kost nu de helft (scrypt N = 2^14 in plaats van 2^15). Op de testtelefoon duurde een back-up ongeveer 10 seconden; met build `08f7bcae` merkbaar sneller (bevestigd door de eigenaar). De beveiliging hangt vooral af van de herstelcode (120 willekeurige bits uit de app). Oudere back-upbestanden blijven gewoon te openen.
- **Gevolg voor social media:** geen.

## 2026-12-12 – Back-up getest op een echte Android-telefoon
- **Wat:** de eigenaar heeft met build `6e9612f0` en fictieve gegevens een back-up gemaakt, de code gemaild, alles gewist en de back-up teruggezet: alles kwam terug. Het maken duurde ongeveer 10 seconden. Nog niet getest: iOS en overzetten tussen Android en iOS.
- **Gevolg voor social media:** back-up en herstel werken op Android. Nog steeds geen claims als "veilig" of "onkraakbaar".

## 2026-12-12 – Privacyverklaring en voorwaarden online
- **Wat:** `site/` staat via GitHub Pages online: https://yvovdtol.github.io/sameday-app/privacy/ en https://yvovdtol.github.io/sameday-app/terms/ (versie 1.2, concept). Wordt bijgewerkt bij elke samenvoeging in main die `site/` wijzigt.
- **Gevolg voor social media:** je mag naar deze pagina's verwijzen (bijv. in een profiel). Noem ze geen definitieve of juridisch gecontroleerde teksten.

## 2026-12-12 – Besluiten verdienmodel: € 3,99 per maand, eigen proef, geen gezinsdeling
- **Wat:** besluiten van de eigenaar, vastgelegd in `docs/PROJECTBESLUITEN.md` §5: eigen proef van 14 dagen vanaf het eerste gebruik; daarna één maandabonnement van € 3,99 (geen jaarabonnement); geen Apple Family Sharing; tijdens de bèta niet-handelaar in Google Play. **Nog niets hiervan staat aan in de app.**
- **Gevolg voor social media:** noem **geen** prijs, proef of abonnement zolang `docs/APP-FUNCTIONALITEITEN.md` het niet als beschikbaar noemt.

## 2026-12-12 – Doelgroep Google Play: gemengd
- **Wat:** de eigenaar kiest in Google Play een gemengde doelgroep (volwassenen en kinderen); het gezinsbeleid van Google geldt. Zie `docs/GOOGLE-PLAY.md` §4 en §6.
- **Gevolg voor social media:** richt content op ouders en gezinnen; geen content die kinderen zelf aanspoort de app te downloaden.

## 2026-12-12 – Herstelcode mailen naar jezelf
- **Wat:** (in bèta-build `6e9612f0`, statisch gecontroleerd: geen nieuwe Android-rechten) op het scherm *Back-up maken* staat onder de herstelcode de knop "Mail de code naar mezelf". Die opent de eigen mailapp met de code al ingevuld; het gezin vult zelf het adres in. Zonder mailapp verschijnt het deelmenu. SameDay verstuurt en ontvangt niets. Een korte tip: bewaar de back-up liefst niet in hetzelfde account als je mail. Het vinkje heet nu "Ik heb de herstelcode opgeschreven of bewaard". De privacyverklaring (1.2) noemt dit in "Back-up en herstel".
- **Gevolg voor social media:** geen. Noem het mailen van de code niet als veiligheidsvoordeel.

## 2026-12-12 – Back-up en herstel, leeftijdscategorieën, juridische versie 1.2 en verdienmodel (besluit)
- **Wat:**
  - **Back-up en herstel (nieuw):** in *Instellingen → Back-up en herstel* maakt het gezin een versleuteld back-upbestand en bewaart het zelf (Drive, iCloud, OneDrive, computer). Beveiligd met een herstelcode van 25 tekens. Terugzetten kan ook op het welkomstscherm ("Ik heb een back-up"). De app controleert het bestand eerst helemaal en overschrijft pas daarna iets. Een vergeten code is niet te herstellen.
  - **Herinnering:** optioneel één keer per maand een herinnering om een back-up te maken, en een rustige kaart op *Vandaag* na lange tijd zonder back-up.
  - **Leeftijden:** volwassenen hoeven geen leeftijd meer in te vullen; tieners (13–17) zijn een categorie; alleen bij kinderen (tot en met 12) vraagt de app de leeftijd in jaren. Bestaande herinneringen blijven bewaard.
  - **Architectuur (besluit):** alles blijft lokaal en versleuteld op het toestel; geen account, geen centrale database met gezinsgegevens. De cloudkoppeling is bevroren. Zie `docs/PROJECTBESLUITEN.md`.
  - **Verdienmodel (besluit, nog niet actief):** gratis bèta; na de lancering 14 dagen proef en daarna één abonnement via Apple of Google. Herinneringen blijven altijd zichtbaar; back-up en herstel blijven gratis. **In de app staat dit uit.**
  - **Nieuwe bèta-APK:** build `19d0a212` met al het bovenstaande. Statisch gecontroleerd: geen nieuwe Android-rechten.
  - **Privacyverklaring en voorwaarden 1.2:** nieuw hoofdstuk "Back-up en herstel"; leeftijden aangepast.
- **Gevolg voor social media:**
  - Back-up en herstel en de leeftijdscategorieën zijn beschikbaar in de app (bèta). Je mag ze rustig noemen ("maak zelf een back-up en bewaar die waar je wilt").
  - Noem de back-up niet "onkraakbaar", "100% veilig" of "gecontroleerd": de versleuteling is niet extern gecontroleerd en nog niet op echte toestellen getest.
  - Vermeld altijd dat het gezin de herstelcode zelf bewaart als je over back-ups schrijft.
  - Noem **geen** proefperiode, abonnement of prijs: dat staat nog niet in `docs/APP-FUNCTIONALITEITEN.md` als beschikbaar.
  - Gebruik geen oude schermafbeeldingen met leeftijden bij volwassenen.

## 2026-12-12 – Juridische versie 1.1, akkoordknop en licentieoverzicht
- **Wat:**
  - **Welkomstscherm:** nieuwe knop "Ik ga akkoord en ga verder" (in 8 talen). Pas daarna verschijnen "Stel je gezin samen" en het voorbeeldgezin. Versie en datum van het akkoord blijven op het toestel.
  - **Vandaag:** bij een nieuwe versie van de voorwaarden een kaart met "Lezen" en "Ik ga akkoord".
  - **Instellingen → Licenties:** nieuw scherm met de open-sourceonderdelen en lettertypen.
  - **Privacyverklaring 1.1:** geen grondslag meer voor gegevens op het toestel (rol nog te beoordelen); oude testversies blijven bij Expo naar updates vragen tot ze zijn bijgewerkt; nieuw: "Verplicht of vrijwillig" en "Deze website"; kinderen mogen zelf contact opnemen; toetsenborden en systeemdiensten vallen buiten SameDay.
  - **Voorwaarden 1.1:** de akkoordknop; overstap van downloadlink naar Google Play wist de gegevens, zonder herstelbelofte; licenties.
  - **Techniek:** deelafbeeldingen worden na het delen verwijderd; geen automatisch invullen in tekstvelden; overbodige Android-rechten geblokkeerd; geen app-waarschuwingen in het logboek van de releasebuild.
  - **Documenten:** `docs/DATALEK-PROTOCOL.md`, `docs/DPIA-TOETS.md`, `docs/TESTAFSPRAAK.md`, `docs/LICENTIES.md`; `docs/PRIVACY-VERWERKINGEN.md` en `docs/GOOGLE-PLAY.md` herzien.
- **Gevolg voor social media:**
  - Nieuwe schermen (welkomstscherm met akkoordknop) wijken af van oudere schermafbeeldingen; gebruik geen oude schermafbeeldingen van het welkomstscherm.
  - Noem SameDay niet "juridisch gecontroleerd" of "AVG-proof": de teksten zijn een concept.
  - Geen nieuwe claims over privacy of veiligheid: de controles op een echt toestel moeten nog gebeuren.

## 2026-12-12 – Juridische teksten versie 1.0 (ter eindcontrole) en nieuwe bèta-build
- **Wat:**
  - **Privacyverklaring:**
    - vaste bewaartermijnen: 6 maanden voor mail en feedback, testers tot 30 dagen na de test;
    - grondslagen per verwerking;
    - Gmail als ontvanger;
    - de rol van SameDay bij gegevens op het toestel;
    - de mogelijke verlenging van de reactietermijn;
    - rechtstreeks klagen bij de toezichthouder;
    - geen absolute garanties meer.
  - **Voorwaarden:**
    - nieuwe aansprakelijkheidstekst;
    - genuanceerd intellectueel eigendom;
    - gronden voor wijzigingen;
    - bèta voor Nederland en de EU.
  - **Welkomstscherm:** "Door verder te gaan, ga je akkoord met de gebruiksvoorwaarden. Lees ook de privacyverklaring." Bestaande testers zien één keer een melding over de nieuwe versie.
  - **Nieuwe bèta-APK** zonder update-controle bij Expo (build `e47b44c1`). De oude downloadlinks (builds `dd3ae9c4` en `4213020c`) zijn ingetrokken.
  - **iOS:** de versleutelingssleutel blijft op het toestel en gaat niet mee in een iCloud-back-up.
  - **Intern overzicht** van verwerkingen, belangenafwegingen en bewaarbeleid: `docs/PRIVACY-VERWERKINGEN.md`.
- **Gevolg voor social media:**
  - De teksten zijn niet formeel juridisch goedgekeurd: noem ze niet zo.
  - De gesloten bèta is alleen voor Nederland en de EU.
  - Gebruik geen downloadlinks.

## 2026-12-12 – Privacyverklaring en voorwaarden herschreven (versie 0.2, concept)
- **Wat:**
  - De privacyverklaring noemt nu de verantwoordelijke, per verwerking doel, rol en grondslag, de afweging van het gerechtvaardigd belang, bewaartermijnen, rechten, klachtrecht, kinderen en ouders, en een korte uitleg voor kinderen. Wat nog niet vaststaat, staat er als ‘nog te bevestigen’.
  - De voorwaarden hebben nieuwe delen over aansprakelijkheid, toepasselijk recht, intellectueel eigendom, wijzigingen en beëindiging, en "geen vervanging voor professionele hulp".
  - Het welkomstscherm zegt nu "Jullie antwoorden blijven op dit toestel." met een link naar de privacyverklaring.
  - Versie, datum en verantwoordelijke staan in `src/config/legal.ts`; `site/site.config.json` is vervallen.
- **Gevolg voor social media:**
  - De zin "Jullie herinneringen blijven privé binnen je gezin." staat niet meer in de app. Gebruik hem niet.
  - De teksten blijven een concept: citeer ze niet als gecontroleerd en doe geen privacyclaims die er niet letterlijk in staan.

## 2026-12-12 – Privacycontrole: technische aanpassingen
- **Wat:**
  - Bèta- en productiebuilds vragen niet meer bij Expo naar updates (`SAMEDAY_UPDATES=off`). Nieuwe versies komen alleen via een nieuwe build of Google Play. De preview-build en de al verspreide bèta-APK vragen nog wel naar updates.
  - Conceptantwoorden worden nu ook versleuteld opgeslagen.
  - "Alle gegevens verwijderen" wist nu ook de reservekopie van onleesbare gegevens, conceptantwoorden, niet-verstuurde feedback en exportbestanden.
  - Een gearchiveerd gezinslid kan nu definitief worden verwijderd, met de eigen antwoorden en hoogtepunten.
- **Gevolg voor social media:** geen. Versleuteling en verwijdering zijn nog niet op echte toestellen gecontroleerd: prijs ze niet aan.

## 2026-12-12 – Besluit over juridische controle
- **Wat:**
  - Voor de bèta zonder cloud komt er geen betaalde juridische controle. De eigenaar keurt de privacyverklaring en de voorwaarden zelf goed.
  - Vóór cloud voor echte gezinnen en vóór het abonnement volgt één gerichte toets door een privacyjurist.
- **Gevolg voor social media:** noem de privacyteksten nooit "juridisch gecontroleerd" of "gecontroleerd door een jurist". Dat zijn ze niet.

## 2026-12-12 – Privacyverklaring als webpagina
- **Wat:**
  - De privacyverklaring en de voorwaarden staan klaar als openbare webpagina in 8 talen (`site/`). De pagina wordt gemaakt uit dezelfde teksten als de app.
  - De privacytekst in de app en op de pagina vermeldt nu ook dat de app bij Expo naar updates vraagt, met welke technische gegevens daarbij meegaan. Gezinsgegevens gaan niet mee.
  - Nog niet online, nog als concept gemarkeerd, en verantwoordelijke en contact ontbreken nog.
- **Gevolg voor social media:**
  - Nog geen. Verwijs pas naar de privacypagina als die online staat en juridisch gecontroleerd is (dat komt in dit logboek).
  - Doe geen uitspraken over privacy op basis van deze conceptteksten.

## 2026-12-12 – Roadmap: abonnement
- **Wat:**
  - Op de roadmap staat een abonnement voor de officiële lancering: twee weken gratis proberen, daarna maandelijks.
  - Herinneringen blijven ook na het stoppen leesbaar en exporteerbaar.
  - De bèta blijft gratis.
- **Gevolg voor social media:**
  - Noem nog geen prijzen, proefperiode of abonnement. Het is niet gebouwd en de details liggen nog niet vast.
  - Een bèta-oproep mag wel zeggen dat meedoen gratis is.

## 2026-12-11 – Voorbereiding gesloten test in Google Play
- **Wat:**
  - De build voor Google Play staat klaar. Het is een app-bundel zonder testprofiel, account of cloud.
  - Android-rechten die de app niet gebruikt, zijn geblokkeerd: over andere apps tekenen en de oude opslagrechten.
  - Er zijn conceptteksten en -afbeeldingen voor de Play Store, met het fictieve voorbeeldgezin. Ze staan in `store/google-play/`.
  - Het draaiboek staat in `docs/GOOGLE-PLAY.md`.
  - Kleine verbetering: op smalle telefoons staat de knop *Andere volgorde* nu onder de titel in plaats van buiten het kaartje.
  - Nog niet gestart, omdat de eigenaar eerst het ontwikkelaarsaccount en een online privacyverklaring regelt.
- **Gevolg voor social media:**
  - Nog geen.
  - Er is geen lanceringsdatum en nog geen downloadlink; `src/config/links.ts` blijft leeg.
  - Hoe testgezinnen zich aanmelden, beslist de eigenaar nog (zie `docs/GOOGLE-PLAY.md` §5).
  - De afbeeldingen in `store/google-play/` zijn alleen voor de Play Store en geen Brand Kit-bestanden; gebruik ze niet voor social media.

## 2026-12-10 – Eerste Android-testversies
- **Wat:**
  - Een installeerbare Android-app (APK) voor de eigenaar, met het testprofiel voor de cloudtest.
  - Een aparte bètaversie voor een paar testgezinnen: zonder testprofiel, account of cloud. Alle gegevens blijven op de telefoon van het gezin.
  - Nog geen iPhone-versie en niets in de Play Store of App Store.
- **Gevolg voor social media:** geen. De app is niet gepubliceerd; gebruik geen downloadlinks en roep niet op tot testen.

## 2026-12-10 – Roadmap: één telefoon per gezin in de bèta
- **Wat:** in de bèta gebruikt een gezin één account op één telefoon; de cloud is back-up en herstel. "Twee telefoons per gezin" staat op de roadmap voor na de bèta.
- **Gevolg voor social media:** geen. Noem geen accounts, cloud of meerdere telefoons: dat is nog niet beschikbaar.

## 2026-12-10 – Testprofiel voor de cloudtest
- **Wat:**
  - Testbuilds hebben een schakelaar *Testprofiel met fictieve gegevens*: een apart profiel, bijvoorbeeld met het voorbeeldgezin. Het eigen gezin blijft onaangeraakt.
  - Account en cloud zijn alleen in het testprofiel te gebruiken; vóór een cloudkopie bevestigt de ouder dat het om fictieve gegevens gaat.
  - Aanleiding: bij een test kwam een echt gezin in de testdatabase. Dat is direct verwijderd en gecontroleerd (0 rijen over).
- **Gevolg voor social media:**
  - Geen. Testfunctie, niet beschikbaar voor gebruikers.

## 2026-12-10 – Account en cloudkopie (alleen in testbuilds)
- **Wat:**
  - Nieuw scherm *Instellingen → Account en cloud (test)*: inloggen met een e-mailcode, een kopie in de cloud zetten, herstellen op een nieuwe telefoon, uitloggen en het account verwijderen.
  - Alleen zichtbaar in testbuilds die met het staging-project zijn verbonden. In gewone builds verandert niets.
  - De telefoon blijft de hoofdopslag; zonder verbinding wacht de cloudkopie tot er weer verbinding is.
- **Gevolg voor social media:**
  - Geen. Accounts en cloudopslag zijn **niet beschikbaar** voor gebruikers en mogen niet worden genoemd.

## 2026-12-10 – Database-staging ingericht en getest
- **Wat:**
  - Een apart Supabase-project "SameDay staging" (EU) bevat nu alle tabellen en beveiligingsregels, alleen voor fictieve testgegevens.
  - De scheiding tussen gezinnen is daar met fictieve accounts getest: 32 van 32 controles geslaagd.
  - De app gebruikt de cloud nog niet; alles staat nog alleen op het toestel.
- **Gevolg voor social media:**
  - Geen. Cloudopslag, synchronisatie en inloggen zijn **nog niet beschikbaar**.
- **Aanvulling:** op staging is inloggen met een e-mailcode ingesteld en met een testaccount gecontroleerd. In de app zit dit nog niet.

## 2026-12-09 – Versleutelde opslag op het toestel en databasetests
- **Wat:**
  - Op iOS en Android worden de gezinsgegevens op het toestel versleuteld opgeslagen, met een sleutel in de Keychain/Keystore. Bestaande gegevens worden bij de volgende opslag automatisch omgezet.
  - Android maakt geen app-back-up meer van de gegevens (die zou zonder sleutel onleesbaar zijn). Vereist een nieuwe build.
  - `npm run test:db` test alle databasemigraties en de scheiding tussen gezinnen op een lokale testdatabase met fictieve accounts.
  - Niets verandert aan het uiterlijk of de schermen.
- **Gevolg voor social media:**
  - Geen. Noem de versleuteling **nog niet** in content: ze is nog niet op echte toestellen gecontroleerd (zie `docs/APP-FUNCTIONALITEITEN.md`).

## 2026-12-09 – Merkstrategie bijgewerkt: alleen het familietafel-logo
- **Wat:**
  - `docs/MERKSTRATEGIE.md` beschrijft nu het familietafel-logo als enige merkbeeld, op verzoek van de eigenaar.
  - De oude tafelscène (`TableScene`) is vervallen. Ze stond al niet meer in de app of in `brand/doodles/`.
  - Er zijn 8 doodles in de Brand Kit.
- **Gevolg voor social media (actie):**
  - Draai `bash social-media/sync-brand.sh` en lees dit logboek.
  - Vervang in alle sjablonen en concepten de tafelscène door het logo uit `brand/logo/`. Kies de variant volgens `brand/README.md` → Logo.
  - Controleer `brand/overview.html` voor het actuele overzicht.

## 2026-12-09 – Privacy en voorbereiding op de bèta
- **Wat:**
  - "Help de vragen verbeteren" (anonieme duimpjes-totalen) staat nu standaard uit. Bestaande installaties zijn eenmalig teruggezet; er werd nog nooit iets verstuurd.
  - Engels is de standaardtaal; de toesteltaal wordt voorgesteld.
  - Databasemigratie `0006` (concept): strengere scheiding tussen gezinnen en een functie om een account te verwijderen.
  - Nieuw: `docs/PRIVACY-EN-JURIDISCH.md` (privacy- en juridische eisen per markt) en de bèta-voorbereiding in `docs/TESTPLAN.md`.
  - Bijzondere momenten (feestdagthema's, verjaardagsfelicitatie, Nieuwjaar en voornemens, kwartaal- en jaarterugblik) staan gepland voor versie 1.1/1.2 in `docs/ROADMAP.md`.
- **Gevolg voor social media:**
  - Bijzondere momenten en feestdagthema's zijn **nog niet beschikbaar**.
  - Maak geen privacyclaims buiten wat in `docs/PRIVACY-EN-JURIDISCH.md` als ✅ staat. Ook "veilig in de cloud" of "versleuteld" mag niet: er is nog geen cloud en de lokale opslag is niet versleuteld.

## 2026-12-09 – Oude tafelillustratie vervangen door het logo
- **Wat:**
  - De oude tafelillustratie (`TableScene`: een ovale tafel met vijf stoelen) stond nog onder Herinneringen, Mijn gezin, de onboarding, het jaaroverzicht en op de deelkaart. Overal staat nu het officiële beeldmerk.
  - `TableScene` is uit de app en uit de Brand Kit verwijderd (`brand/doodles/TableScene.svg` bestaat niet meer).
  - De onderkant van de deelkaart toont nu de slogan en `HeartTrail`; het logo staat al bovenaan.
  - Rustiger wisselen tussen gezinsleden: het antwoordveld blijft staan en alleen de naam vervaagt (480 ms in plaats van 380 ms).
  - Tijden volgen nu taal en land (bijvoorbeeld 6:00 PM in de VS, 18:00 in Nederland).
- **Gevolg voor social media:**
  - Gebruik `TableScene` niet meer en vervang die in bestaande ontwerpen door het logo uit `brand/logo/`.
  - `docs/MERKSTRATEGIE.md` noemt de tafelscène nog als merkillustratie. Dat document past de app-sessie alleen op verzoek van de eigenaar aan; volg tot die tijd `brand/README.md`.

## 2026-12-09 – Fase 3: Techniek (instellingen, bijzondere dagen, gegevens)
- **Wat:**
  - 31 nieuwe pictogrammen (onder meer eten, extra dieren, speelgoed, koffer, ringen, kalender met hart, download, meldingen uit) en hertekende duim omhoog en omlaag. Alles staat in `brand/icons/`.
  - 23 nieuwe persoonlijke tekens, waaronder een nieuwe groep "Eten" (73 in totaal).
  - Bijzondere dagen: verjaardagen (alleen dag en maand), vakanties, jubilea en eigen dagen, elk met een passende vraag.
  - Herinneringsmeldingen op vraagdagen: standaard uit, zonder namen of antwoorden, volledig uit te zetten.
  - Instellingen met inklapbare secties; gearchiveerde gezinsleden terugzetten; jaarlijkse leeftijdscheck.
  - Exporteren (bestand of tekst) en "Alle gegevens verwijderen" met een apart bevestigingsscherm.
  - Conceptteksten voor privacyverklaring en voorwaarden, gemarkeerd als niet juridisch gecontroleerd.
  - Kopjes in hoofdletters volgen nu de taal (Turks: "TARİH" in plaats van "TARIH").
  - Testplan voor publicatie: `docs/TESTPLAN.md`.
- **Gevolg voor social media:**
  - De nieuwe pictogrammen mogen gebruikt worden.
  - Bijzondere dagen, export en de inklapbare instellingen mogen genoemd worden.
  - Herinneringsmeldingen staan als 🟡: noem ze niet als beschikbaar.
  - Account, cloud en synchronisatie bestaan nog niet.
  - Maak geen privacyclaims op basis van de conceptteksten.

## 2026-12-09 – Fase 2: Herinneringen
- **Wat:**
  - "Een beetje ouder.": na een terugkerende vraag verschijnen de antwoorden van toen rustig één voor één naast die van nu. Daarvoor blijven ze verborgen.
  - Keuze in Instellingen: een vraag komt terug na een halfjaar of na een jaar.
  - Herinneringen: zoeken, filters (gezinslid, soort, categorie, jaar en maand, favorieten), een hartje voor favorieten, antwoorden aanpassen en aanvullen, en een vergeten avond toevoegen.
  - "Jullie jaar in woorden": een jaaroverzicht onder Mijn gezin.
- **Gevolg voor social media:** deze functies staan nu als ✅ in `docs/APP-FUNCTIONALITEITEN.md` en mogen genoemd worden. Gebruik nooit echte of voorbeeldantwoorden in content.

## 2026-12-09 – Nieuw logo
- **Wat:**
  - Het goedgekeurde logo is uitgewerkt: vier gezinsleden rond een tafel met een hart, het woordmerk "SameDay" met een terracotta stip, en de slogan.
  - Varianten in `brand/logo/svg/` en `brand/logo/png/`: volledig, met naam, horizontaal en los beeldmerk. Elk in kleur (licht en donker, transparant en met achtergrond) en in één kleur.
  - Ook: app-iconen voor iOS en Android, opstartscherm, favicon en Instagram-profielfoto.
  - Nieuwe logokleuren (`logoColors` in `tokens.json` → `logo`). De overige huiskleuren blijven gelijk.
  - In de app: welkomstscherm, deelkaart en onder aan Instellingen.
  - Het oude beeldmerk (`brand/logo/sameday-mark.svg`) en de PNG-kopieën in `brand/logo/` zijn vervangen.
- **Gevolg voor social media:** gebruik alleen nog het nieuwe logo. De regels staan in `brand/README.md` → Logo. Voor de profielfoto: `brand/logo/png/instagram-profile-light.png`.

## 2026-12-09 – Brand Kit en samenwerking opgezet
- **Wat:**
  - Centrale Brand Kit in `brand/`, gegenereerd uit de app: tokens, typografie, 181 pictogrammen, 9 doodles, logo en app-iconen.
  - Vragenbibliotheek in `docs/content/questions.json` (101 vragen, 8 talen).
  - Gedeelde documentatie, plus `CLAUDE.md` met de werkafspraken.
- **Gevolg voor social media:** dit is het startpunt. Gebruik uitsluitend deze bestanden.

## 2026-12-09 – Vragen delen en duimpjes
- **Wat:**
  - Een vraag delen als tekst of als 9:16-deelkaart in de huisstijl (logo, vraag, slogan, uitnodiging).
  - Optionele duimpjes op vragen.
  - Pictogrammen `thumbUp` en `thumbDown` toegevoegd.
- **Gevolg voor social media:** de deelkaart is de visuele basis voor Stories en posts (zie `brand/README.md`). Er is nog geen downloadlink.

## 2026-12-09 – Fase 1: gebruikservaring
- **Wat:**
  - Tabblad "Mijn gezin" met gedeelde momenten en mijlpalen.
  - "Praat nog even verder" bij elke vraag.
  - 40 nieuwe vragen in de nieuwe categorieën Humor, Dilemma's, Favorieten, Elkaar leren kennen, De wereld, Stellingen en Bijzondere dagen.
  - Een iets donkerder grijs voor tekst (`inkMuted #74695F`, `inkFaint #9A8E82`).
- **Gevolg voor social media:** er zijn meer vraagcategorieën om uit te putten. Gebruik de nieuwe grijswaarden.
