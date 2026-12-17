# Actuele appfunctionaliteiten

> Gedeeld document. De app-sessie werkt dit bij zodra een functie verandert (zie `CLAUDE.md`). Stand: 12 december 2026.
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
| Talen | ✅ | 8 talen (nl, en, de, fr, es, it, pt, tr), inclusief alle vragen en vervolgvragen; enkelvoud en meervoud kloppen per taal. Engels is de standaard- en terugvaltaal; de toesteltaal wordt voorgesteld en is altijd te wijzigen. Datums en tijden volgen taal en land |
| Landen en feestdagen | ✅ | 33 landen, 21 feestdagen; het gezin kiest zelf zijn tradities (nooit afgeleid uit het land) |
| Voorbeeldgezin | ❌ | Verwijderd uit de app op 14-12-2026 (wie erop tikte, kwam er niet makkelijk weer uit). Het fictieve gezin bestaat nog alleen voor tests, winkelafbeeldingen en de ontwikkelversie |
| Opslag | ✅ | Alleen lokaal op het toestel. Er komt geen centrale database met gezinsgegevens (besluit A3 in `docs/PROJECTBESLUITEN.md`) |
| Leeftijden | ✅ | Kinderen tot en met 12 met een leeftijd in jaren; tieners (13–17) en volwassenen alleen als categorie. Ouders krijgen geen leeftijdsvraag meer. Bestaande gegevens worden bij de update omgezet; alle antwoorden en hoogtepunten blijven. Getest in unittests en de webversie |
| Account en cloudkopie | ⛔ niet beschikbaar, bevroren | Komt er niet voor gezinnen (besluit A3). Alleen in testbuilds voor het staging-project: ouders loggen in met een e-mailcode, zetten een kopie in de cloud, herstellen op een nieuwe telefoon, loggen uit of verwijderen hun account. Getest met nepdiensten; inloggen en de eerste cloudkopie ook op de echte testdatabase (alleen fictieve gegevens, in een apart testprofiel). Niet aanprijzen |
| Versleutelde opslag op het toestel | 🟡 | Gezinsgegevens en conceptantwoorden. Gebouwd en getest in unittests (iOS en Android; niet in de webvoorvertoning). ⛔ Nog niet op echte toestellen gecontroleerd en niet extern beoordeeld: niet als functie aanprijzen |
| Instellingen | ✅ | Inklapbare secties met een korte samenvatting per onderdeel |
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
| Praat nog even verder | ✅ | 2–3 vervolgvragen per vraag, afgestemd op leeftijd, niet opgeslagen en niet verplicht |
| Hoogtepunten van vandaag | ✅ | Los van de vraag, vrijwillig, één per gezinslid per dag |
| Begroeting | ✅ | Hangt af van het tijdstip; het aantal gedeelde momenten staat onderaan |
| Feestdagvragen | ✅ | Een passende vraag rond feestdagen die het gezin viert |
| Bijzondere dagen (verjaardag, vakantie, jubileum, begin en einde schooljaar, eigen dag) | ✅ | Het gezin kiest zelf welke dagen bijzonder zijn en krijgt dan een passende vraag. Bij verjaardagen alleen dag en maand, geen geboortejaar. Begin en einde van het schooljaar voegt het gezin zelf toe (data verschillen per regio); daarvoor zijn 5 + 5 vragen die per jaar wisselen |
| Momenten van het jaar | ✅ | Eigen categorie, aan of uit te zetten. Een vraag op de eerste dag van elk seizoen (noordelijk of zuidelijk halfrond volgens het land; geen seizoenen voor landen rond de evenaar en "internationaal") en een kwartaalterugblik op 31 maart, 30 juni en 30 september. 22 vragen die per jaar wisselen. Feestdagen en bijzondere dagen van het gezin gaan voor. Bestaande gezinnen krijgen de categorie eenmalig aan |
| Jaarlijkse leeftijdscheck | ✅ | Eén keer per jaar een rustige vraag of de leeftijden nog kloppen, met "Klopt" of "Aanpassen" |
| Vraagdagen | ✅ | Kies de weekdagen; snelkeuzes elke dag / doordeweeks / 3× per week / weekend |
| Herinneringsmeldingen | 🟡 | Voorlopig standaard uit (standaard aan om 18:00 voor nieuwe gezinnen komt met de nieuwe onboarding, die nog op goedkeuring wacht; bestaande keuzes blijven altijd staan). Een melding van het toestel zelf op vraagdagen, op een gekozen tijd, zonder namen of antwoorden; volledig uit te zetten. Hooguit één per dag, twee weken vooruit gepland en opnieuw bij elke keer openen; geen melding meer zodra de vraag van vandaag is begonnen. 32 wisselende teksten per taal, zonder schuldgevoel of reeksen. Een tik op de melding opent de vraag van vandaag. Wie de app twee weken niet opent, krijgt daarna vanzelf geen meldingen meer. Werkt alleen in de iOS- en Android-app. Nog niet op een echt toestel getest |

## Vragen

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vragenbibliotheek | ✅ | 1000 gewone vragen in 14 categorieën, plus 58 vragen voor feestdagen, bijzondere dagen en momenten van het jaar; alle in 8 talen, met vervolgvragen (`docs/VRAGENBIBLIOTHEEK.md`) |
| Categorieën aan/uit | ✅ | Elke categorie heeft een beschrijving, voorbeelden en een schakelaar |
| Terugkerende vragen | ✅ | Een beantwoorde vraag komt op z'n vroegst terug na een jaar, of na een halfjaar (keuze in Instellingen). Nieuwe vragen blijven de regel: het eerste halfjaar alleen nieuwe vragen, daarna ongeveer 1 op de 7 vraagdagen een terugblik, vanaf ongeveer een jaar 1 op de 4, en nooit twee terugblikken achter elkaar. Op een terugblikdag gaat de vraag van precies een jaar geleden voor |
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
| Persoonlijke tekens (avatars) | ✅ | 73 eigen pictogrammen in 6 groepen (onder meer dieren, eten, spelen) plus "eigen letter", in 6 kleuren |
| Gezinsleden verwijderen | ✅ | Wie niet meer aan tafel zit, wordt eerst gearchiveerd: antwoorden en hoogtepunten blijven bewaard en terugzetten kan in Instellingen. Een gearchiveerd gezinslid kan daarna ook definitief worden verwijderd, met de eigen antwoorden, hoogtepunten en bijzondere dagen. In het cloud-testprofiel blijft een verwijderd gezinslid voorlopig in de testdatabase staan |

## Delen

| Functie | Status | Toelichting |
|--------|--------|-------------|
| Vraag delen als tekst | ✅ | Via het deelmenu van iOS/Android. Alleen de vraag en een uitnodiging, nooit antwoorden of namen |
| Vraag delen als kaart (9:16) | ✅ | Kaart in de huisstijl voor Stories/status. Nog niet op een echt toestel getest |
| Downloadlink in gedeelde berichten | ⛔ | Leeg tot de app gepubliceerd is (`src/config/links.ts`) |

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
| Privacyverklaring en voorwaarden | 🟡 | Versie 1.2 (concept, met back-up en leeftijdscategorieën), in 8 talen, in de app en als webpagina (`site/`, online sinds 12-12-2026: https://yvovdtol.github.io/sameday-app/privacy/ en https://yvovdtol.github.io/sameday-app/terms/). Vertalingen niet onafhankelijk gecontroleerd. ⛔ niet formeel juridisch goedgekeurd; open punten staan als ‘nog te bevestigen’ in de tekst |
| Akkoord met de voorwaarden | ✅ | Welkomstscherm: tekst met links naar beide documenten en de knop "Ik ga akkoord en ga verder". De app bewaart alleen versie en datum, en alleen op het toestel; dit is geen AVG-toestemming. Bij een nieuwe versie vraagt een kaart op Vandaag opnieuw om akkoord. Getest in de webversie; op een toestel nog te controleren |
| Licenties | ✅ | Instellingen → Licenties: alle open-sourceonderdelen in de app en de lettertypen, met licentie, copyright en volledige tekst. De native Android-bibliotheken staan er alleen in het algemeen (nog niet volledig) |
| Proefperiode en abonnement | ⛔ | Alleen voorbereid en **uitgeschakeld** (`src/config/commerce.ts`). De bèta is gratis. Niet noemen als beschikbaar; prijs en periodes zijn nog niet bepaald |
| Publicatie in App Store / Google Play | ⛔ | Fase 4 |
