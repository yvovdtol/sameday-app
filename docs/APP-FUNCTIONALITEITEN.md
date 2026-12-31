# Actuele appfunctionaliteiten

> Gedeeld document. De app-sessie werkt dit bij zodra een functie verandert (zie `CLAUDE.md`). Stand: 31 december 2026.
>
> **Status:**
> - ✅ = beschikbaar in de app
> - 🟡 = deels / alleen voorbereid
> - ⛔ = nog niet gebouwd
>
> **Controle:** "Niet gecontroleerd" betekent: nog niet technisch of juridisch gecontroleerd voor publicatie.
>
> **Gepubliceerd:** iPhone 1.0.1 staat in de App Store in landen buiten de EU (28-12-2026 gecontroleerd in 17 landen, waaronder VS, VK, Canada en Australië). In geen enkel gecontroleerd EU-land, dus ook niet in Nederland en België: Apple controleert de handelaarsstatus nog. Android staat **niet** openbaar in Google Play, alleen in een gesloten test.

## Wat we over de lancering mogen zeggen

| Onderwerp | Wel | Niet |
|--------|--------|-------------|
| iPhone | "Now on the App Store", met https://apps.apple.com/app/id6849658277 zodra de eigenaar de post goedkeurt, voor publiek buiten de EU of met "in selected countries" | Dat SameDay in Nederland, België of de rest van de EU te downloaden is |
| Android | "Coming to Android", zonder datum | Een Google Play-link, een datum of "available on Android" |
| Prijs | Gratis te downloaden, met een maandabonnement. In de App Store afgelezen op 28-12-2026: VS $3.99, VK £3.99, Canada $4.99, Australië $5.99, Nieuw-Zeeland $6.99, Zwitserland CHF 3.00, Noorwegen 49 kr. In internationale posts liever geen bedrag: "price shown in the App Store". € 3,99 pas zodra de EU open is | Eén bedrag voor alle landen; "gratis app" zonder het abonnement te noemen |
| Proef | "14 days free for new subscribers, then a monthly subscription that renews automatically unless cancelled". Start via de App Store, met betaalgegevens | "Geen betaalgegevens nodig" of "geen verplichting" |
| Eerste gesprek | De eerste avond is gratis, zonder abonnement | |
| Zonder abonnement | Bestaande herinneringen blijven te bekijken en te exporteren | |
| Uit de winkeltekst | 1000 vragen in 14 categorieën, 8 talen, geen account, geen advertenties, streaks of punten | Beoordelingen of aantallen gebruikers: die zijn er nog niet. Claims over veiligheid of versleuteling |

## Basis

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Platforms | ✅ | iOS en Android (React Native + Expo SDK 58), en een webversie voor ontwikkeling |
| Talen | ✅ | 8 talen (nl, en, de, fr, es, it, pt, tr), inclusief alle vragen en vervolgvragen; enkelvoud en meervoud kloppen per taal. Engels is de standaard- en terugvaltaal; de toesteltaal wordt voorgesteld en is altijd te wijzigen. Datums en tijden volgen taal en land |
| Landen en feestdagen | ✅ | 33 landen, 21 feestdagen; het gezin kiest zelf zijn tradities (nooit afgeleid uit het land) |
| Voorbeeldgezin | ❌ | Verwijderd uit de app op 14-12-2026 (wie erop tikte, kwam er niet makkelijk weer uit). Het fictieve gezin bestaat nog alleen voor tests, winkelafbeeldingen en de ontwikkelversie |
| Opslag | ✅ | Alleen lokaal op het toestel. Er komt geen centrale database met gezinsgegevens (besluit A3 in `docs/PROJECTBESLUITEN.md`) |
| Leeftijden | ✅ | Kinderen tot en met 12 met een leeftijd in jaren; tieners (13–17) en volwassenen alleen als categorie. Ouders krijgen geen leeftijdsvraag meer. Bestaande gegevens worden bij de update omgezet; alle antwoorden en hoogtepunten blijven. Getest in unittests en de webversie |
| Account en cloudkopie | ⛔ niet beschikbaar, bevroren | Komt er niet voor gezinnen (besluit A3). Alleen in testbuilds voor het staging-project: ouders loggen in met een e-mailcode, zetten een kopie in de cloud, herstellen op een nieuwe telefoon, loggen uit of verwijderen hun account. Getest met nepdiensten; inloggen en de eerste cloudkopie ook op de echte testdatabase (alleen fictieve gegevens, in een apart testprofiel). Niet aanprijzen |
| Versleutelde opslag op het toestel | 🟡 | Gezinsgegevens en conceptantwoorden. Gebouwd en getest in unittests (iOS en Android; niet in de webvoorvertoning). ⛔ Nog niet op echte toestellen gecontroleerd en niet extern beoordeeld: niet als functie aanprijzen |
| Instellingen | ✅ | Inklapbare secties met een korte samenvatting per onderdeel |
| Welkom en eerste stappen | ✅ | Na het akkoord met de voorwaarden eerst een kort, warm welkom: waarom SameDay bestaat, daarna hoe. Dan vier stappen: (1) jullie gezin, met een persoonlijke tip; (2) de dagelijkse herinnering en de vraagdagen; (3) taal, land en feestdagen; (4) "Het mooiste komt later", met een duidelijk **fictief** voorbeeld van een terugblik. Het voorbeeld staat alleen op het scherm: het wordt nooit bewaard en telt nergens mee. "Uitleg overslaan" of "Ik ken SameDay al" zet alle uitleg uit; het gezin instellen blijft nodig. In de webversie getest; op echte toestellen nog te testen |
| Uitleg in kleine stukjes | ✅ | Eén onderdeel licht op met een lichte, warme achtergrond en een ballonnetje met uitleg, op het moment dat het relevant is: de vraag van vandaag, inspreken (bij het eerste antwoord), hoogtepunten (na het eerste gesprek), herinneringen (bij het eerste bezoek) en de eerste echte terugblik. Teksten met de namen van het gezin. "Sla dit over" sluit alleen dat stukje, "Alle uitleg stoppen" zet alles uit. Het ballonnetje bedekt nooit het uitgelichte onderdeel; op kleine schermen licht alleen de vraag zelf op en blijft de knop eronder vrij. Respecteert "Beweging verminderen". In de webversie getest (ook op 320×568); op echte toestellen nog te testen |
| Uitleg opnieuw bekijken | ✅ | Instellingen → Uitleg: alles opnieuw, of één onderdeel apart (waarom SameDay, de vraag van vandaag, inspreken, hoogtepunten, herinneringen, terugblikken) |
| Bestaande gebruikers | ✅ | Zien de nieuwe uitleg niet vanzelf; die staat in Instellingen. Hun instellingen, ook die van de herinnering, blijven precies zoals ze waren |
| Toegankelijkheid | ✅ | Respecteert "Beweging verminderen"; rustige overgangen; voldoende contrast voor tekst |
| Overgangen en kleine animaties | ✅ | De vraagkaart draait om. Aan tafel zit het gezin rond een ronde tafel en gaat de beurt rond. Bij klaar verschijnt een vinkje, met een tikje op de telefoon. Oude antwoorden draaien om. Getallen tellen op. Hartjespaden tekenen zich. Een favoriet-hartje veert op. De tabbalk glijdt mee. Alles staat uit bij "Beweging verminderen". |

## Vandaag

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vraag van de dag | ✅ | Eén vraag per vraagdag, met een eenvoudiger formulering voor jonge kinderen |
| Andere vraag | ✅ | Subtiele optie om een andere vraag te kiezen, zolang het gesprek nog niet begonnen is |
| Spreekvolgorde | ✅ | Elke vraagdag begint iemand anders; volgorde opnieuw schudden kan. Toont alleen namen, geen leeftijden |
| Gast aan tafel | ✅ | Onder de spreekvolgorde een klein linkje "Gast toevoegen". De gast doet die avond mee, als laatste in de beurt, en wordt niet aan het gezin toegevoegd. Zonder leeftijd, zonder hoogtepunt. Het antwoord staat bij die avond in de herinneringen en is later aan te passen. Maximaal 6 gasten per avond |
| Niet aan tafel | ✅ | Gezinsleden kun je voor die avond overslaan |
| Antwoorden invullen | ✅ | Rustige stap-voor-stap invoer; tussendoor bewaard |
| Antwoord inspreken | 🟡 | Klein, rustig microfoontje rechtsonder in het antwoordveld: de spraakherkenning van het toestel zelf zet het gesprokene om in tekst, die daarna aan te passen is. Alleen op het toestel (geen online dienst, geen terugval); er wordt geen geluid bewaard. Toestemming pas bij de eerste tik. De knop verschijnt alleen als het toestel dit op het toestel zelf kan (niet in de webversie). Staat de taal nog niet offline op de telefoon, dan vraagt de app Android om hem te downloaden en zegt dat in de app. Gebouwd en in unittests gecontroleerd; **nog niet op echte toestellen getest** (zie `docs/SPRAAK-NAAR-TEKST.md`). ⛔ Niet gecontroleerd |
| Praat nog even verder | ✅ | 2–3 vervolgvragen per vraag, afgestemd op leeftijd, niet opgeslagen en niet verplicht |
| Hoogtepunten van vandaag | ✅ | Los van de vraag, vrijwillig, één per gezinslid per dag |
| Begroeting | ✅ | Hangt af van het tijdstip; het aantal gedeelde momenten staat onderaan |
| Feestdagvragen | ✅ | Een passende vraag rond feestdagen die het gezin viert |
| Bijzondere dagen (verjaardag, vakantie, jubileum, begin en einde schooljaar, eigen dag) | ✅ | Het gezin kiest zelf welke dagen bijzonder zijn en krijgt dan een passende vraag. Bij verjaardagen alleen dag en maand, geen geboortejaar. Begin en einde van het schooljaar voegt het gezin zelf toe (data verschillen per regio); daarvoor zijn 5 + 5 vragen die per jaar wisselen |
| Momenten van het jaar | ✅ | Eigen categorie, aan of uit te zetten. Een vraag op de eerste dag van elk seizoen (noordelijk of zuidelijk halfrond volgens het land; geen seizoenen voor landen rond de evenaar en "internationaal") en een kwartaalterugblik op 31 maart, 30 juni en 30 september. 22 vragen die per jaar wisselen. Feestdagen en bijzondere dagen van het gezin gaan voor. Bestaande gezinnen krijgen de categorie eenmalig aan |
| Jaarlijkse leeftijdscheck | ✅ | Eén keer per jaar een rustige vraag of de leeftijden nog kloppen, met "Klopt" of "Aanpassen" |
| Vraagdagen | ✅ | Kies de weekdagen; snelkeuzes elke dag / doordeweeks / 3× per week / weekend |
| Herinneringsmeldingen | 🟡 | Nieuwe gezinnen kiezen in de eerste stappen: de herinnering staat daar al aan om 18:00, en pas na "Ja, herinner ons" vraagt de telefoon om toestemming. Zonder toestemming of met "Zonder herinnering verder" blijft hij uit. Bestaande keuzes blijven altijd staan. Een melding van het toestel zelf op vraagdagen, op een gekozen tijd, zonder namen of antwoorden; volledig uit te zetten. Hooguit één gespreksmelding per dag, tot drie maanden vooruit gepland en opnieuw bij elke keer openen; geen melding meer zodra de vraag van vandaag is begonnen. 32 wisselende teksten per taal, zonder schuldgevoel of reeksen. Een tik op de melding opent de vraag van vandaag. Zonder gesprek bouwen ze af: twee weken elke vraagdag, daarna één keer per week, na 44 dagen één keer per twee weken en na 90 dagen niets meer; na een gesprek weer normaal. Werkt alleen in de iOS- en Android-app. De dagelijkse melding werkt op de iPhone van de eigenaar (24-12-2026) |
| Warme meldingen af en toe | 🟡 | Vervangen die dag de gewone herinnering, nooit erbovenop. **Terugblik**: eigen tekst op een dag waarop een vraag terugkomt. **Mijlpalen**: 10, 25, 50, 100, 250, 365, 500, 750 en 1000 gedeelde momenten, daarna elke 500; elk maar één keer, op een volgende vraagdag. **Jubilea**: een halfjaar, een jaar en elk volgend jaar na het eerste gesprek, met het echte aantal momenten. **Na een stille periode**: één berichtje na 30 en na 90 dagen zonder gesprek, daarna niets tot het gezin weer praat. Mijlpalen, jubilea en terugkeerberichtjes hooguit twee per kalendermaand en minstens 7 dagen uit elkaar; nooit op een feestdag, familiedag of terugblikdag. Volgorde op één dag: terugkeer, feestdag of familiedag, terugblik, jubileum, mijlpaal, gewone herinnering. Op familiedagen nooit een naam. Zonder abonnement (na een proef) alleen meldingen zolang het gratis eerste gesprek nog niet gevoerd is, daarna geen gespreksmeldingen. Elke soort apart uit te zetten onder Instellingen → Meldingen. Meerdere tekstvarianten in 8 talen. Nog niet op een echt toestel getest |
| Bolletje op het app-icoon | 🟡 | Een rode 1 op het app-icoon die meekomt met de melding van die dag, op de herinneringstijd. Blijft 1, hoeveel dagen er ook voorbijgaan, en verdwijnt zodra de vraag van vandaag begonnen is (beantwoord of beurten overgeslagen). Komt alleen als er die dag een melding is, dus nooit los. Standaard aan, uit te zetten onder Instellingen → Meldingen. Op iPhone alleen als badges zijn toegestaan; wie meldingen al eerder toestond, zet badges aan in de iOS-instellingen. Op Android hangt het af van de launcher (vaak een stipje, soms een cijfer). Nog niet op een echt toestel getest |

## Vragen

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vragenbibliotheek | ✅ | 1000 gewone vragen in 14 categorieën, plus 58 vragen voor feestdagen, bijzondere dagen en momenten van het jaar; alle in 8 talen, met vervolgvragen (`docs/VRAGENBIBLIOTHEEK.md`) |
| Spreiding van vragen | 🟡 | Gelijkende vragen minstens 45 dagen uit elkaar, vragen met "dit jaar" of "dit weekend" alleen op een passend moment, en op de eerste avond een makkelijke vraag. Voor gezinnen met een peuter of kleuter doen vragen voor iets oudere kinderen mee zodra de eigen vragen bijna op zijn, zodat er niets te vroeg terugkomt. Gebouwd en getest in unittests; komt met de volgende versie na 1.0.1 |
| Contact | 🟡 | Instellingen, onderaan: mail naar SameDay via de eigen mailapp. Alleen het versienummer en het soort telefoon staan alvast in het onderwerp. Komt met de volgende versie na 1.0.1 |
| Categorieën aan/uit | ✅ | Elke categorie heeft een beschrijving, voorbeelden en een schakelaar |
| Terugkerende vragen | ✅ | Een beantwoorde vraag komt op z'n vroegst terug na een jaar, of na een halfjaar (keuze in Instellingen; voor nieuwe gezinnen vanaf de volgende versie standaard een halfjaar). Nieuwe vragen blijven de regel: het eerste halfjaar alleen nieuwe vragen, daarna ongeveer 1 op de 7 vraagdagen een terugblik, vanaf ongeveer een jaar 1 op de 4, en nooit twee terugblikken achter elkaar. Op een terugblikdag gaat de vraag van precies een jaar geleden voor |
| Oude antwoorden pas na afloop | ✅ | Eerst antwoordt iedereen opnieuw. Daarna volgt "Een beetje ouder.": de antwoorden van toen verschijnen rustig één voor één naast die van nu, ook over meerdere jaren. Eerdere antwoorden worden nooit overschreven |
| Ontwikkeltest terugkerende vragen | 🟡 | Alleen in de ontwikkelomgeving en in test-updates: "tijdreizen" naar een halfjaar of jaar later. Niet in de publieke app |
| Duimpjes op vragen | ✅ | Optioneel en wijzigbaar. Ze sturen de vraagkeuze een beetje bij, zonder categorieën uit te zetten |
| Anonieme vraagstatistiek | 🟡 | Alleen totalen per vraag. Standaard uit (opt-in); wordt pas verstuurd als de cloud actief is. ⛔ niet juridisch gecontroleerd |

## Herinneringen en Mijn gezin

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Herinneringen | ✅ | Per dag de antwoorden en hoogtepunten, duidelijk gescheiden; "Op deze dag"; blijft snel bij duizenden antwoorden |
| Toen en nu | ✅ | Antwoorden van vorig jaar naast die van nu |
| Gesprek van vandaag terugzien | ✅ | Na het beantwoorden opent "Bekijk het gesprek van vandaag" de antwoorden van vandaag, in de spreekvolgorde. Wie nog niets invulde, kan dat via "Alsnog invullen" doen; met het potloodje pas je antwoorden aan. Is de vraag al eerder gesteld, dan staan ze naast die van toen, met een link om aan te passen of aan te vullen |
| Zoeken en filters | ✅ | Zoeken op woorden (ook zonder accenten); filters op gezinslid, soort (antwoorden/hoogtepunten), categorie, jaar en maand, en favorieten |
| Favorieten | ✅ | Een hartje bij elk antwoord en hoogtepunt |
| Antwoorden aanpassen en aanvullen | ✅ | Eerdere antwoorden en hoogtepunten wijzigen, vergeten antwoorden toevoegen, of een vergeten avond (tot 30 dagen terug) toevoegen. De leeftijd van toen blijft bewaard |
| Mijn gezin | ✅ | Gezinsleden, "samen sinds", gedeelde momenten, antwoorden, hoogtepunten, favorieten, terugkerende vragen |
| Mijlpalen | ✅ | Rustig gevierd (eerste moment, 10/25/50/100 momenten, half jaar, jaar, ...); geen streaks of punten |
| Jullie jaar in woorden | ✅ | Jaaroverzicht onder Mijn gezin: momenten, antwoorden, hoogtepunten, favoriete herinneringen, wat er veranderde, mijlpalen en per gezinslid. Werkt ook als het gezin nog geen jaar meedoet |
| Family Flashback | 🟡 | Gebouwd, nog niet in een uitgebrachte versie: noem het nog niet. Hooguit ongeveer drie keer per jaar een klein gezinsspel met eigen antwoorden van minstens een halfjaar geleden: "Wie zei dit?", "Wat zei papa toen?" en "Is jouw antwoord veranderd?". Geen punten of ranglijst, geen melding. Wordt op het toestel gemaakt, zonder AI of internet. Een ouder kan vooraf kijken en elke herinnering weglaten; uitzetten kan in Instellingen. Regels: `src/domain/flashback.ts` |
| Persoonlijke tekens (avatars) | ✅ | 73 eigen pictogrammen in 6 groepen (onder meer dieren, eten, spelen) plus "eigen letter", in 6 kleuren |
| Gezinsleden verwijderen | ✅ | Wie niet meer aan tafel zit, wordt eerst gearchiveerd: antwoorden en hoogtepunten blijven bewaard en terugzetten kan in Instellingen. Een gearchiveerd gezinslid kan daarna ook definitief worden verwijderd, met de eigen antwoorden, hoogtepunten en bijzondere dagen. In het cloud-testprofiel blijft een verwijderd gezinslid voorlopig in de testdatabase staan |

## Delen

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vraag delen als tekst | ✅ | Via het deelmenu van iOS/Android. Alleen de vraag en een uitnodiging, nooit antwoorden of namen |
| Vraag delen als kaart (9:16) | ✅ | Kaart in de huisstijl voor Stories/status. Nog niet op een echt toestel getest |
| Downloadlink in gedeelde berichten | ⛔ | Leeg zolang de app niet in Nederland en op Android te downloaden is (`src/config/links.ts`) |

## Account, privacy en publicatie

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Account voor ouders, één gezinsaccount, sync, herstel op nieuwe telefoon | ⛔ | Database-opzet met Row Level Security en een veilige overzetfunctie (lokaal → cloud) zijn voorbereid, maar niet actief en niet gecontroleerd. Zie `docs/ARCHITECTURE.md → "Supabase activeren"` |
| Back-up maken | 🟡 | Instellingen → Back-up en herstel. Eén versleuteld bestand met alles, beschermd met een herstelcode van 25 tekens; het gezin bewaart het zelf (iCloud Drive, Google Drive, OneDrive, computer). SameDay krijgt het niet. Toont de datum van de laatste back-up. Knop "Kopieer code" (gemarkeerd als gevoelig: Android 13+ toont hem niet in de klembordvoorvertoning; iOS houdt hem op het toestel en wist hem na 10 minuten). Knop "Mail de code naar mezelf": opent de eigen mailapp met de code ingevuld (het gezin kiest het adres; SameDay verstuurt niets), met de tip de back-up niet in hetzelfde account als de mail te bewaren. Getest in unittests, de webversie en op 12-12-2026 door de eigenaar op een Android-telefoon (maken, wissen, terugzetten: geslaagd; ongeveer 10 seconden); ⛔ niet op iOS getest en niet extern beoordeeld: niet als 'veilig' of 'versleuteld' aanprijzen |
| Back-up terugzetten | 🟡 | Ook vanaf het welkomstscherm, dus op een nieuwe telefoon; ook iPhone ↔ Android (zelfde bestandsformaat). Controleert het bestand en toont een samenvatting vóór er iets verandert; bij een fout blijven de oude gegevens staan. Een vergeten code is niet te herstellen. ⛔ Nog niet op een echt toestel getest |
| Herinnering voor een back-up | 🟡 | Maandelijkse melding, standaard uit; na 60 dagen zonder back-up een rustige kaart op Vandaag. Nog niet op een echt toestel getest |
| Exporteren | ✅ | Alles als bestand (JSON) of de herinneringen als leesbare tekst, via het deelmenu. Nog niet op een echt toestel getest |
| Alle gegevens verwijderen | ✅ | Apart bevestigingsscherm met een export-aanbod en een expliciete "ik begrijp het". Wist de gezinsgegevens, conceptantwoorden, niet-verstuurde feedback, de geaccepteerde versie van de voorwaarden, de herstelcode, en export-, back-up- en deelbestanden in de tijdelijke map van de app. De versleutelingssleutel blijft in de beveiligde opslag van het toestel staan, maar zonder gegevens. Nog niet op een echt toestel gecontroleerd |
| Account verwijderen | ⛔ | Volgt samen met het account |
| Privacyverklaring en voorwaarden | 🟡 | Versie 1.6, online sinds 25-12-2026. In 8 talen, in de app en als webpagina (`site/`, online sinds 12-12-2026: https://yvovdtol.github.io/sameday-app/privacy/ en https://yvovdtol.github.io/sameday-app/terms/). Vertalingen niet onafhankelijk gecontroleerd. ⛔ niet formeel juridisch goedgekeurd; open punten staan als ‘nog te bevestigen’ in de tekst |
| Akkoord met de voorwaarden | ✅ | Welkomstscherm: tekst met links naar beide documenten en de knop "Ik ga akkoord en ga verder". De app bewaart alleen versie en datum, en alleen op het toestel; dit is geen AVG-toestemming. Bij een nieuwe versie vraagt een kaart op Vandaag opnieuw om akkoord. Getest in de webversie; op een toestel nog te controleren |
| SameDay beoordelen | 🟡 | Na minstens vijf afgeronde dagvragen vraagt de app soms om een beoordeling: pas als het gezin na een opgeslagen gesprek terug is op Vandaag, met het eigen venster van Apple of Google. Hooguit drie keer per jaar en minstens 90 dagen ertussen; bijgehouden op het toestel, ook na een update (en niet gewist bij "alle gegevens verwijderen"). Nooit tijdens een gesprek, terugblik, de start of het abonnementsscherm, zonder beloning en voor iedereen gelijk. De winkel bepaalt zelf of het venster echt verschijnt; de app weet niet of iemand een beoordeling gaf. In TestFlight verschijnt niets. Instellingen → "Beoordeel SameDay" opent de pagina in de winkel (Android meteen; iPhone zodra het Apple ID van de app is ingevuld). Gebouwd en met unittests gecontroleerd; **nog niet op echte toestellen getest** |
| Licenties | ✅ | Instellingen → Licenties: alle open-sourceonderdelen in de app en de lettertypen, met licentie, copyright en volledige tekst. De native Android-bibliotheken staan er alleen in het algemeen (nog niet volledig) |
| Proefperiode en abonnement | 🟡 | **iPhone (live) en Android (gebouwd, niet getest), alleen in de productiebuild** (`EXPO_PUBLIC_COMMERCE=1`). Eén abonnement van € 3,99 per maand via de App Store (StoreKit, expo-iap), met de gratis proef van Apple van 14 dagen. Abonnementsscherm met prijs, proef, automatische verlenging, opzeggen en links naar voorwaarden en privacyverklaring; "Aankopen herstellen" en "Abonnement beheren". Het abonnement staat in Instellingen (geen kaart op Vandaag). Het eerste gesprek (één avond) is gratis; daarna zonder abonnement geen nieuwe antwoorden, hoogtepunten of toegevoegde avonden; herinneringen blijven te bekijken, exporteren, back-uppen en verwijderen. Status alleen van de winkel, versleuteld op het toestel bewaard, nooit in de back-up. Het abonnement staat sinds de lancering op de App Store-pagina (gecontroleerd 28-12-2026). Een echte aankoop is nog niet door de eigenaar bevestigd |
| Code inwisselen | 🟡 | "Heb je een code?" op het abonnementsscherm opent het inwisselscherm van Apple of Google. Gebouwd op 31-12-2026, nog niet in een build en niet met een echte code getest |
| Publicatie in App Store / Google Play | 🟡 | App Store: live buiten de EU, versie 1.0.1. EU: wacht op Apple. Google Play: gesloten test (`docs/GOOGLE-PLAY.md`) |
| Gegevens gaan niet open | 🟡 | Een herstelscherm in plaats van het welkomstscherm: opnieuw proberen, een back-up terugzetten of opnieuw beginnen. Wat niet open wil, blijft op het toestel staan. Gebouwd op 31-12-2026, nog niet in een build |
