# App Store: TestFlight en eerste inzending

> Stand: 20 december 2026, avond. **Ingediend ter beoordeling:** iOS 1.0 (build 7) met het abonnement `sameday_monthly` (groep SameDay, € 3,99, 2 weken gratis), handmatige release. Engels (U.K.) en Nederlands ingevuld; de andere 6 talen volgen bij een update. Schermafbeeldingen 1206×2622 gebruikt. Wacht op App Review.
> Hoort bij `docs/GOOGLE-PLAY.md` (zelfde app, zelfde besluiten) en `docs/TESTPLAN.md` → "Bèta".
> Teksten over privacy en de antwoorden op de vragenlijsten zijn **concepten**. Laat ze nakijken voordat je ze definitief maakt (zie `docs/PRIVACY-EN-JURIDISCH.md`).

## 0. Kort: wat jij morgen doet

| # | Stap | Wie | Tijd |
|---|------|-----|------|
| 1 | ✅ Apple Developer Program: aanmelden en betalen (§2.1) | jij | klaar (19-12-2026) |
| 2 | KvK-inschrijving, zakelijk adres, betaalovereenkomst en handelaarsstatus (§2.2) | jij | KvK: 1 tot een paar dagen |
| 3 | De app aanmaken in App Store Connect (§2.3) | jij | 10 min |
| 4 | Eerste iOS-build maken en uploaden (§2.4): één keer met je Apple ID inloggen bij EAS | jij, ik help | 10 min, daarna ±30 min bouwen |
| 5 | Exportvragen beantwoorden (§5) en de build in TestFlight op je eigen iPhone zetten | jij | 10 min |
| 6 | Op je iPhone testen (§7) | jij | een avond aan tafel |
| 6b | Abonnement aanmaken in App Store Connect (§2.6) en in TestFlight kopen met een sandbox-account (§7) | jij | 20 min |
| 7 | Winkelvermelding invullen (§3, §4, §6) en ter beoordeling indienen, samen met het abonnement | jij, ik zet alles klaar | 45 min |

Stap 3 tot en met 6 kunnen al vóór de KvK rond is: TestFlight werkt zonder betaalovereenkomst. Stap 7 pas na stap 6: zo controleert Apple niet een versie die wij zelf nog nooit op een iPhone hebben gezien.

## 1. Wat in de app al klaar is

| Onderdeel | Stand |
|-----------|-------|
| Bundle-ID | `app.sameday.mobile` (gelijk aan Android). Kan na de eerste upload nooit meer veranderen |
| Build | `eas build --profile production --platform ios`. Zelfde profiel als Google Play: geen cloud, geen testprofiel, geen update-controle bij Expo (`EXPO_PUBLIC_CLOUD_OFF=1`, `SAMEDAY_UPDATES=off`) |
| Versienummers | Getoonde versie `1.0.0` uit `app.json`. Het buildnummer beheert EAS en verhoogt het bij elke build (`appVersionSource: remote`, `autoIncrement`) |
| Alleen iPhone | `supportsTablet: false`. Dan vraagt Apple geen iPad-schermafbeeldingen. De app draait op een iPad wel in iPhone-formaat |
| Toestemmingsteksten | Microfoon en spraakherkenning (voor inspreken), in alle 8 talen via `assets/locales/*.json`. Meldingen vraagt iOS zelf |
| Privacy-manifest | `ios.privacyManifests` in `app.json`: geen tracking, geen verzamelde gegevens, UserDefaults met reden `CA92.1`. De bibliotheken (React Native, Expo-modules, AsyncStorage, view-shot) leveren hun eigen manifest mee; EAS voegt ze samen |
| Sleutel van de opslag | In de iOS-sleutelhanger met `AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY`: gaat niet mee naar een ander toestel of een iCloud-back-up. Zie §7 en `docs/ROADMAP.md` |
| Privacyverklaring | Versie 1.4 (concept, 19-12-2026): nieuw kopje "App Store en TestFlight" en een zin over iPhone-back-ups, in 8 talen. **Pas online na samenvoegen in `main`** (GitHub Pages). Bestaande gebruikers krijgen de kaart om opnieuw akkoord te geven |
| Schermafbeeldingen | `store/app-store/`: 5 iPhone-schermen 1320×2868 (JPEG, geen transparantie), nl en en, met een korte zin erboven en het fictieve voorbeeldgezin. Opnieuw maken: `node scripts/store/app-store.cjs` (met de webpreview aan) |
| App-pictogram | `assets/icon.png` (1024×1024). Apple maakt de rest zelf |

## 2. Stappen voor jou

### 2.1 Apple Developer Program

1. Zorg voor een **Apple ID met twee-factor-authenticatie** (staat op elke recente iPhone standaard aan). Gebruik bij voorkeur het Apple ID waarmee je ook wilt testen.
2. Download de app **Apple Developer** op je iPhone, log in en tik op *Account → Enroll Now*. Via de app gaat de identiteitscontrole het snelst (foto van je ID-kaart of paspoort).
3. Kies **Individual / Sole Proprietor**. Een organisatie vraagt een D-U-N-S-nummer en een rechtsvorm; die heeft SameDay (nog) niet.
4. Betaal **€ 99 per jaar** (automatisch verlengd; kun je uitzetten). Na goedkeuring krijg je een mail "Welcome to the Apple Developer Program".

**Let op, naam in de winkel:** bij een persoonlijk account toont de App Store je **eigen naam** als verkoper ("Yvo van der Tol"), niet "SameDay". Dat is later alleen te veranderen door over te stappen naar een organisatieaccount (met KvK en D-U-N-S) en de app over te dragen. De privacyverklaring noemt je naam al als verantwoordelijke, dus dit is consistent.

### 2.2 KvK, overeenkomsten en handelaarsstatus

Omdat de app meteen een abonnement heeft, verkoop je in de EU aan consumenten. Dan ben je vrijwel zeker **handelaar** (`docs/GOOGLE-PLAY.md` §9). **[jurist]** indien je twijfelt.

1. **KvK-inschrijving** als eenmanszaak (online met DigiD bij [kvk.nl](https://www.kvk.nl/inschrijven/), ongeveer € 85). Je krijgt een KvK-nummer en een btw-nummer van de Belastingdienst.
2. **Adres:** besluit 19-12-2026: het **eigen woonadres**. Apple toont bij een handelaar adres, telefoonnummer en e-mail in de App Store; dat is bewust aanvaard. Tip: gebruik `sameday.familyapp@gmail.com` als e-mail en zo mogelijk een apart telefoonnummer.
3. In [App Store Connect](https://appstoreconnect.apple.com) → *Business*:
   - **Paid Apps Agreement** accepteren, met je **bankrekening** (op jouw naam) en de **belastingformulieren** (het Amerikaanse W-8BEN voor een Nederlandse eenmanszaak: "geen Amerikaanse belastingplicht").
   - **Handelaarsstatus (Digital Services Act): "I'm a trader"**, met de gegevens uit stap 1 en 2. Apple controleert die; dat kan een paar dagen duren.
   - Zonder deze twee kan Apple het abonnement niet goedkeuren. TestFlight met een sandbox-account werkt wel al.
- Apple int de btw in de EU en betaalt je het bedrag zonder btw en zonder commissie uit (15% met het *Small Business Program*: aanmelden kan op [developer.apple.com/app-store/small-business-program](https://developer.apple.com/app-store/small-business-program/), anders 30%).

### 2.3 De app aanmaken in App Store Connect

*Apps → + → New App*:

| Veld | Invullen |
|------|----------|
| Platform | iOS |
| Name | `SameDay`. Is de naam al bezet, dan `SameDay: vragen aan tafel` (zie §3 voor andere talen). Laat het mij weten, dan pas ik de teksten aan |
| Primary Language | **English (U.K.)** (besluit 19-12-2026): gelijk aan de standaardtaal van de app; landen zonder eigen vertaling zien Engels. Nederlands en de andere 6 talen voeg je toe als extra lokalisatie |
| Bundle ID | `app.sameday.mobile`. Staat hij er nog niet tussen, laat dan eerst stap 2.4 lopen: EAS registreert hem, of maak hem zelf aan bij [Identifiers](https://developer.apple.com/account/resources/identifiers/list) (Explicit, zonder extra mogelijkheden) |
| SKU | `sameday.ios` (alleen voor jezelf) |
| User Access | Full Access |

✅ Aangemaakt op 19-12-2026. **Apple ID van de app: 6849658277** (staat in `eas.json` → `submit.production.ios.ascAppId`).

### 2.4 Eerste build en upload

De eerste keer moet EAS met jouw Apple ID een distributiecertificaat en een provisioning profile maken. Dat kan alleen interactief, dus op je eigen computer (Windows of Mac, beide goed; er is geen Xcode nodig):

```bash
npx eas-cli@latest login          # je Expo-account (samedayapp)
npx eas-cli@latest build --platform ios --profile production
#   → "Do you want to log in to your Apple account?"  Yes
#   → Apple ID + code op je iPhone; EAS maakt certificaat en profiel
npx eas-cli@latest submit --platform ios --latest
#   → laat EAS een App Store Connect API-sleutel maken en bewaren
```

- Het wachtwoord van je Apple ID gaat alleen naar Apple en Expo, nooit in de repository of in de chat.
- De certificaten en de API-sleutel staan daarna bij Expo (*Credentials*). Vanaf dan kan ik nieuwe iOS-builds maken en uploaden vanuit de cloud, zonder dat jij inlogt.
- Liever niets op je computer? Start dan een Remote Control-sessie in deze thread, of maak zelf een API-sleutel (*Users and Access → Integrations → App Store Connect API*, rol *App Manager*) en upload het `.p8`-bestand op expo.dev → *Credentials*.

Na het uploaden verwerkt Apple de build (5 tot 30 minuten). Daarna staat hij onder *TestFlight*.

### 2.5 TestFlight

- In TestFlight kopen testers altijd in de sandbox: er wordt nooit echt afgeschreven.

- **Interne test (meteen, zonder beoordeling):** *TestFlight → Internal Testing → +*, voeg jezelf toe. Installeer de app **TestFlight** op je iPhone en open de uitnodiging.
### 2.6 Het abonnement aanmaken

*App Store Connect → de app → Monetization → Subscriptions*:

1. **Subscription Group:** naam `SameDay`.
2. **Subscription:** Reference Name `SameDay maandelijks`, **Product ID `sameday_monthly`** (precies zo; de app zoekt deze naam).
3. **Duration:** 1 month. **Family Sharing:** uit (besluit 12-12-2026).
4. **Price:** € 3,99 in Nederland; laat Apple de andere landen afleiden.
5. **Introductory Offer:** *Free*, **2 weeks**, voor alle landen, *New subscribers*.
6. **Localization** (minstens Nederlands en Engels): Display Name `SameDay`, Description `Elke vraagdag een nieuwe vraag en al jullie antwoorden bewaard.` / `A new question every question day, with all your answers kept.`
7. **Review Information:** een schermafbeelding van het abonnementsscherm (maak ik na de eerste build) en de notitie: `Unlocks new questions and saving answers. Memories stay viewable without a subscription.`
8. Het eerste abonnement gaat mee met de eerste app-versie ter beoordeling: kies het bij *In-App Purchases and Subscriptions* op de versiepagina.

**Sandbox-tester** (om te kopen zonder te betalen): *Users and Access → Sandbox → Test Accounts → +*, met een e-mailadres dat nog geen Apple ID is. Op je iPhone: *Instellingen → Developer → Sandbox Apple Account* (of je wordt erom gevraagd bij de eerste aankoop in TestFlight). In sandbox duurt een maand een paar minuten.

### 2.7 TestFlight-details

- **Externe test (testgezinnen):** vraagt een korte *Beta App Review* (meestal binnen een dag). Vul dan de testinformatie in (§6) en kies uitnodigen per e-mail of een openbare link. Het e-mailadres van testers staat in de privacyverklaring 1.4, die moet dan dus online staan.
- Een TestFlight-build verloopt na 90 dagen.

## 3. Winkelteksten (voor de eerstvolgende versie na 1.0.1)

> Akkoord van de eigenaar op 28-12-2026: nieuwe ondertitel (Engels en Nederlands), zoekwoorden, teksten en schermafbeeldingen; de naam blijft **SameDay**. Pas invullen samen met die versie: de zin over een halfjaar klopt pas daarin.

Regels: alleen functies die in `docs/APP-FUNCTIONALITEITEN.md` als ✅ staan. Het abonnement staat in elke beschrijving (Apple eist prijs, proef, verlenging en links naar de voorwaarden en de standaard-EULA). Zet de **EULA** in App Store Connect op *Standard Apple EULA*. Niet genoemd: inspreken, versleuteling, back-up en "veilig" (nog niet op een iPhone getest), cloud en accounts. Limieten van Apple: naam 30, ondertitel 30, promotietekst 170, trefwoorden 100, beschrijving 4000 tekens.

**Voor alle talen gelijk**

| Veld | Waarde |
|------|--------|
| Naam | SameDay |
| Privacy Policy URL | https://yvovdtol.github.io/sameday-app/privacy/ (met de taal van de bezoeker) |
| Support URL | https://yvovdtol.github.io/sameday-app/terms/ (bevat het contactadres). Een aparte supportpagina kan later |
| Marketing URL | leeg laten |
| Copyright | 2026 Yvo van der Tol |
| Categorie | Primair *Lifestyle*, secundair leeg |
| Prijs van de app | Gratis te downloaden, met het abonnement `sameday_monthly` (§2.6) |

### Nederlands

- **Ondertitel:** Praten aan tafel & bewaren
- **Promotietekst:** Elke vraagdag één vraag voor het hele gezin. Later komt een vraag soms terug, en zie je wat iedereen toen zei.
- **Trefwoorden:** gezin,vragen,kinderen,gesprek,herinneringen,dagboek,ouders,avondeten,familie,samen,opgroeien
- **Beschrijving:**

```text
SameDay brengt op elke vraagdag één vraag op tafel, voor het hele gezin. Iedereen geeft antwoord, om de beurt. Wat jullie zeggen, bewaart SameDay.

Een halfjaar of een jaar later komt een vraag soms terug. Eerst antwoordt iedereen opnieuw. Daarna zie je de antwoorden van toen naast die van nu. Same table. Same question. A little older.

• 1000 vragen in 14 categorieën, met een eenvoudiger versie voor jonge kinderen
• Vragen rond feestdagen, de seizoenen en jullie eigen bijzondere dagen
• Elke vraagdag begint iemand anders
• Vervolgvragen als je nog even wilt doorpraten
• Hoogtepunten van de dag, los van de vraag
• Herinneringen met zoeken, filters, favorieten en "Op deze dag"
• Jullie jaar in woorden: een rustig jaaroverzicht
• Zelf kiezen op welke dagen er een vraag is
• In 8 talen

Geen account nodig. Geen streaks, punten of advertenties.

Abonnement: voor nieuwe vragen en antwoorden is een abonnement nodig. Nieuwe abonnees krijgen de eerste 14 dagen gratis, daarna een maandprijs die je in de app ziet voordat je bevestigt. Het abonnement verlengt automatisch, tot je het uiterlijk 24 uur voor het einde van de periode opzegt in de instellingen van je Apple ID. Jullie herinneringen blijven ook zonder abonnement te bekijken en te exporteren.

Voorwaarden: https://yvovdtol.github.io/sameday-app/terms/
Privacy: https://yvovdtol.github.io/sameday-app/privacy/
Licentieovereenkomst (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

### English (primaire taal, U.K.)

- **Subtitle:** Dinner conversation & memories
- **Promotional text:** One question for the whole family on each question day. Later some questions come back, and you see what everyone said back then.
- **Keywords:** family,question,kids,parent,table,journal,daily,starter,talk,keepsake,mealtime,children,prompt,diary
- **Description:**

```text
SameDay brings one question to the table on each question day, for the whole family. Everyone answers, one at a time. SameDay keeps what you say.

Six months or a year later, some questions come back. First everyone answers again. Then you see the answers from back then next to today's. Same table. Same question. A little older.

• 1000 questions in 14 categories, with a simpler version for young children
• Questions around holidays, the seasons and your own special days
• A different person starts each question day
• Follow-up questions when you want to keep talking
• Highlights of the day, separate from the question
• Memories with search, filters, favourites and "On this day"
• Your year in words: a calm look back
• Choose which days have a question
• In 8 languages

No account needed. No streaks, points or ads.

Subscription: new questions and answers need a subscription. New subscribers get the first 14 days free, then a monthly price, shown in the app before you subscribe. The subscription renews automatically unless you cancel it in your Apple ID settings at least 24 hours before the end of the period. Your memories can still be viewed and exported without a subscription.

Terms: https://yvovdtol.github.io/sameday-app/terms/
Privacy: https://yvovdtol.github.io/sameday-app/privacy/
Licence agreement (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

### Deutsch

- **Untertitel:** Eine Frage am Tisch, jeden Tag
- **Werbetext:** An jedem Fragetag eine Frage für die ganze Familie. Später kommen manche Fragen zurück, und ihr seht, was alle damals gesagt haben.
- **Schlüsselwörter:** Familie,Fragen,Abendessen,Gespräch,Kinder,Erinnerungen,Tagebuch,Eltern,Esstisch,reden
- **Beschreibung:**

```text
SameDay bringt an jedem Fragetag eine Frage auf den Tisch, für die ganze Familie. Alle antworten, einer nach dem anderen. Was ihr sagt, bewahrt SameDay auf.

Nach einem halben oder einem ganzen Jahr kommen manche Fragen zurück. Zuerst antworten alle noch einmal. Danach seht ihr die Antworten von damals neben denen von heute. Same table. Same question. A little older.

• 1000 Fragen in 14 Kategorien, mit einer einfacheren Version für kleine Kinder
• Fragen zu Feiertagen, Jahreszeiten und euren eigenen besonderen Tagen
• An jedem Fragetag beginnt jemand anderes
• Anschlussfragen, wenn ihr noch weiterreden wollt
• Höhepunkte des Tages, unabhängig von der Frage
• Erinnerungen mit Suche, Filtern, Favoriten und „An diesem Tag“
• Euer Jahr in Worten: ein ruhiger Jahresrückblick
• Selbst wählen, an welchen Tagen es eine Frage gibt
• In 8 Sprachen

Kein Konto nötig. Keine Streaks, Punkte oder Werbung.

Abo: Für neue Fragen und Antworten braucht ihr ein Abo. Neue Abonnenten bekommen die ersten 14 Tage kostenlos, danach zum Monatspreis, den die App vor dem Abschluss anzeigt. Das Abo verlängert sich automatisch, außer du kündigst es spätestens 24 Stunden vor Ende des Zeitraums in den Einstellungen deiner Apple-ID. Eure Erinnerungen bleiben auch ohne Abo sichtbar und exportierbar.

Bedingungen: https://yvovdtol.github.io/sameday-app/terms/
Datenschutz: https://yvovdtol.github.io/sameday-app/privacy/
Lizenzvertrag (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

### Français

- **Sous-titre :** Une question à table par jour
- **Texte promotionnel :** Une question pour toute la famille à chaque jour de question. Plus tard, certaines questions reviennent, et vous voyez ce que chacun avait dit.
- **Mots-clés :** famille,questions,dîner,table,conversation,enfants,souvenirs,journal,parents,discuter
- **Description :**

```text
SameDay apporte une question à table à chaque jour de question, pour toute la famille. Chacun répond, à tour de rôle. Ce que vous dites, SameDay le garde.

Six mois ou un an plus tard, certaines questions reviennent. D’abord, chacun répond à nouveau. Ensuite, vous voyez les réponses d’alors à côté de celles d’aujourd’hui. Same table. Same question. A little older.

• 1000 questions dans 14 catégories, avec une version plus simple pour les jeunes enfants
• Des questions autour des fêtes, des saisons et de vos propres jours spéciaux
• À chaque jour de question, quelqu’un d’autre commence
• Des questions de relance quand vous voulez continuer à parler
• Les moments forts de la journée, à part de la question
• Des souvenirs avec recherche, filtres, favoris et « Ce jour-là »
• Votre année en mots : un bilan de l’année tout en douceur
• Choisissez les jours où il y a une question
• En 8 langues

Aucun compte nécessaire. Pas de séries, de points ni de publicités.

Abonnement : les nouvelles questions et réponses nécessitent un abonnement. Les nouveaux abonnés profitent des 14 premiers jours gratuits, puis un prix mensuel, affiché dans l’app avant l’abonnement. L’abonnement se renouvelle automatiquement, sauf résiliation dans les réglages de votre identifiant Apple au plus tard 24 heures avant la fin de la période. Vos souvenirs restent consultables et exportables sans abonnement.

Conditions : https://yvovdtol.github.io/sameday-app/terms/
Confidentialité : https://yvovdtol.github.io/sameday-app/privacy/
Contrat de licence (EULA) : https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

### Español

- **Subtítulo:** Una pregunta en la mesa al día
- **Texto promocional:** Una pregunta para toda la familia en cada día de pregunta. Más adelante algunas preguntas vuelven y veis lo que dijo cada uno entonces.
- **Palabras clave:** familia,preguntas,cena,mesa,conversación,niños,recuerdos,diario,padres,hablar
- **Descripción:**

```text
SameDay lleva una pregunta a la mesa en cada día de pregunta, para toda la familia. Todos responden, por turnos. Lo que decís, SameDay lo guarda.

Seis meses o un año después, algunas preguntas vuelven. Primero todos responden de nuevo. Después veis las respuestas de entonces junto a las de ahora. Same table. Same question. A little older.

• 1000 preguntas en 14 categorías, con una versión más sencilla para niños pequeños
• Preguntas para las fiestas, las estaciones y vuestros propios días especiales
• Cada día de pregunta empieza otra persona
• Preguntas de seguimiento cuando queréis seguir hablando
• Los mejores momentos del día, aparte de la pregunta
• Recuerdos con búsqueda, filtros, favoritos y «Tal día como hoy»
• Vuestro año en palabras: un resumen tranquilo del año
• Elegid qué días hay pregunta
• En 8 idiomas

Sin cuenta. Sin rachas, puntos ni anuncios.

Suscripción: las preguntas y respuestas nuevas necesitan una suscripción. Los nuevos suscriptores tienen los primeros 14 días gratis y después un precio mensual, que la app muestra antes de suscribirse. La suscripción se renueva automáticamente, salvo que la canceles en los ajustes de tu ID de Apple al menos 24 horas antes del final del periodo. Vuestros recuerdos se pueden seguir viendo y exportando sin suscripción.

Condiciones: https://yvovdtol.github.io/sameday-app/terms/
Privacidad: https://yvovdtol.github.io/sameday-app/privacy/
Contrato de licencia (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

### Italiano

- **Sottotitolo:** Una domanda a tavola al giorno
- **Testo promozionale:** Una domanda per tutta la famiglia in ogni giorno di domanda. Più avanti alcune domande tornano, e vedete cosa aveva detto ognuno allora.
- **Parole chiave:** famiglia,domande,cena,tavola,conversazione,bambini,ricordi,diario,genitori,parlare
- **Descrizione:**

```text
SameDay porta una domanda a tavola in ogni giorno di domanda, per tutta la famiglia. Tutti rispondono, a turno. Quello che dite, SameDay lo conserva.

Sei mesi o un anno dopo, alcune domande tornano. Prima tutti rispondono di nuovo. Poi vedete le risposte di allora accanto a quelle di oggi. Same table. Same question. A little older.

• 1000 domande in 14 categorie, con una versione più semplice per i bambini piccoli
• Domande per le feste, le stagioni e i vostri giorni speciali
• In ogni giorno di domanda inizia qualcun altro
• Domande di approfondimento quando volete continuare a parlare
• I momenti più belli della giornata, separati dalla domanda
• Ricordi con ricerca, filtri, preferiti e «In questo giorno»
• Il vostro anno in parole: un riepilogo tranquillo dell’anno
• Scegliete in quali giorni c’è una domanda
• In 8 lingue

Nessun account necessario. Niente serie, punti o pubblicità.

Abbonamento: per nuove domande e risposte serve un abbonamento. I nuovi abbonati hanno i primi 14 giorni gratis, poi un prezzo mensile, mostrato nell’app prima di abbonarsi. L’abbonamento si rinnova automaticamente, a meno che tu non lo disdica nelle impostazioni del tuo ID Apple almeno 24 ore prima della fine del periodo. I vostri ricordi restano visibili ed esportabili anche senza abbonamento.

Condizioni: https://yvovdtol.github.io/sameday-app/terms/
Privacy: https://yvovdtol.github.io/sameday-app/privacy/
Contratto di licenza (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

### Português

- **Subtítulo:** Uma pergunta à mesa por dia
- **Texto promocional:** Uma pergunta para toda a família em cada dia de pergunta. Mais tarde, algumas perguntas voltam e veem o que cada um disse nessa altura.
- **Palavras-chave:** família,perguntas,jantar,mesa,conversa,crianças,memórias,diário,pais,falar
- **Descrição:**

```text
O SameDay traz uma pergunta para a mesa em cada dia de pergunta, para toda a família. Todos respondem, à vez. O que dizem, o SameDay guarda.

Seis meses ou um ano depois, algumas perguntas voltam. Primeiro, todos respondem de novo. Depois veem as respostas dessa altura ao lado das de agora. Same table. Same question. A little older.

• 1000 perguntas em 14 categorias, com uma versão mais simples para crianças pequenas
• Perguntas para as festas, as estações e os vossos dias especiais
• Em cada dia de pergunta, começa outra pessoa
• Perguntas de seguimento quando querem continuar a conversa
• Os melhores momentos do dia, à parte da pergunta
• Memórias com pesquisa, filtros, favoritos e «Neste dia»
• O vosso ano em palavras: um resumo tranquilo do ano
• Escolham em que dias há pergunta
• Em 8 línguas

Sem conta. Sem sequências, pontos ou anúncios.

Subscrição: perguntas e respostas novas precisam de uma subscrição. Os novos subscritores têm os primeiros 14 dias grátis e depois um preço mensal, que a app mostra antes de subscrever. A subscrição renova-se automaticamente, a menos que a canceles nas definições do teu ID Apple pelo menos 24 horas antes do fim do período. As vossas memórias continuam visíveis e exportáveis sem subscrição.

Termos: https://yvovdtol.github.io/sameday-app/terms/
Privacidade: https://yvovdtol.github.io/sameday-app/privacy/
Contrato de licença (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

### Türkçe

- **Alt başlık:** Her gün sofrada bir soru
- **Tanıtım metni:** Her soru gününde tüm aile için bir soru. Daha sonra bazı sorular geri gelir ve herkesin o zaman ne söylediğini görürsünüz.
- **Anahtar kelimeler:** aile,sorular,akşam yemeği,sofra,sohbet,çocuklar,anılar,günlük,ebeveyn,konuşma
- **Açıklama:**

```text
SameDay her soru gününde tüm aile için sofraya bir soru getirir. Herkes sırayla cevap verir. Söylediklerinizi SameDay saklar.

Altı ay ya da bir yıl sonra bazı sorular geri gelir. Önce herkes yeniden cevap verir. Ardından o zamanki cevapları bugünkülerin yanında görürsünüz. Same table. Same question. A little older.

• 14 kategoride 1000 soru, küçük çocuklar için daha basit bir sürümle
• Bayramlar, mevsimler ve size özel günler için sorular
• Her soru gününde başka biri başlar
• Biraz daha konuşmak istediğinizde takip soruları
• Sorudan ayrı olarak günün en güzel anları
• Arama, filtreler, favoriler ve "Bu günde" ile anılar
• Kelimelerle yılınız: sakin bir yıl özeti
• Hangi günlerde soru olacağını kendiniz seçin
• 8 dilde

Hesap gerekmez. Seri, puan veya reklam yok.

Abonelik: yeni sorular ve cevaplar için abonelik gerekir. Yeni aboneler ilk 14 günü ücretsiz alır, ardından abone olmadan önce uygulamada gösterilen aylık ücret geçerlidir. Abonelik, dönem bitmeden en az 24 saat önce Apple Kimliği ayarlarından iptal edilmezse otomatik olarak yenilenir. Anılarınız abonelik olmadan da görünür ve dışa aktarılabilir kalır.

Koşullar: https://yvovdtol.github.io/sameday-app/terms/
Gizlilik: https://yvovdtol.github.io/sameday-app/privacy/
Lisans sözleşmesi (EULA): https://www.apple.com/legal/internet-services/itunes/dev/stdeula/
```

**Schermafbeeldingen:** upload de vijf bestanden uit `store/app-store/` bij *iPhone 6.9"*: de `en`-set bij English (U.K.), de `nl`-set bij Nederlands. Verwijder daarna de oude afbeeldingen (1206×2622) bij *iPhone 6.3"*, anders blijven die zichtbaar op die toestellen. Voor de andere zes talen hoeft niets: Apple gebruikt dan de Engelse schermen van de primaire taal; het voorbeeldgezin heeft alleen Nederlandse en Engelse antwoorden.

## 4. App Privacy (privacylabel)

*App Store Connect → de app → App Privacy*. Concept, **laten controleren**:

| Vraag | Antwoord | Waarom |
|-------|----------|--------|
| Privacy Policy URL | https://yvovdtol.github.io/sameday-app/privacy/ | Versie 1.4 moet dan online staan (na samenvoegen in `main`) |
| Do you or your third-party partners collect data from this app? | **No, we do not collect data from this app** → label *Data Not Collected* | Apple telt als "verzamelen": gegevens die het toestel verlaten en langer dan nodig voor directe afhandeling bewaard worden. De productiebuild zet cloud, vraagfeedback en update-controle uit; gezinsgegevens blijven op het toestel |
| Back-up | Niet verzameld | Het gezin maakt zelf een bestand en kiest zelf waar het heen gaat (deelmenu). SameDay ontvangt het niet |
| Inspreken | Niet verzameld | Herkenning op het toestel (`requiresOnDeviceRecognition`), geen geluid bewaard. Nog op een iPhone te bevestigen in vliegtuigmodus (§7) |
| Mail aan ons | Niet via de app | Het gezin opent zelf zijn mailapp. Mail valt onder de privacyverklaring, niet onder het label van de app |
| Crashgegevens, TestFlight-feedback | Niet door de app | Die verzamelt Apple zelf, met toestemming op het toestel; Apple telt dat niet mee in het label van de ontwikkelaar |
| Abonnement en aankopen | Niet verzameld | Apple handelt de betaling af. De app vraagt de status op het toestel aan StoreKit en stuurt niets naar ons of naar een andere dienst (geen RevenueCat, geen eigen server). De verkoopoverzichten in App Store Connect zijn van Apple, zonder namen |

Opnieuw invullen zodra cloud, vraagfeedback of updates aangaan.

## 5. Exportregels voor versleuteling

Apple vraagt bij elke build of de app versleuteling gebruikt (*Missing Compliance* in TestFlight). SameDay versleutelt gezinsgegevens en het back-upbestand met standaardalgoritmen (scrypt, XChaCha20-Poly1305 uit `@noble`), **naast** de versleuteling van iOS zelf.

| Vraag in App Store Connect | Antwoord |
|----------------------------|----------|
| Does your app use encryption? | Yes |
| Which type? | *Standard encryption algorithms instead of, or in addition to, using or accessing the encryption within Apple's operating system* |
| Will the app be available in France? | **No**, zolang er geen Franse verklaring is (zie hieronder) |

- **Frankrijk:** Apple vraagt bij standaardalgoritmen buiten iOS een *French encryption declaration* (ANSSI), alleen als de app in Frankrijk te krijgen is ([bron](https://developer.apple.com/help/app-store-connect/reference/app-information/export-compliance-documentation-for-encryption/)). Advies: Frankrijk voorlopig uitzetten bij *Pricing and Availability*. Dat past bij het advies uit `docs/GOOGLE-PLAY.md` §6: eerst Nederland of de EU. Franstalige gezinnen in België blijven de app wel krijgen. Een ANSSI-verklaring kan later. **[eigenaar]**
- **VS (EAR):** voor standaardalgoritmen vraagt Apple geen CCATS. Of SameDay onder een uitzondering valt (gegevensbescherming is niet de hoofdfunctie), blijft je eigen verantwoordelijkheid ([bron](https://developer.apple.com/help/app-store-connect/manage-app-information/overview-of-export-compliance)). **[jurist]** indien nodig.
- Na het eerste antwoord kan ik `ios.config.usesNonExemptEncryption` in `app.json` zetten, zodat Apple het niet bij elke build vraagt. Dat doe ik pas als het antwoord vaststaat.

## 6. Overige vragen bij de inzending

**Leeftijdsclassificatie** (*App Information → Age Rating*; de vragenlijst is in 2025 vernieuwd). Overal *None* of *No*:

| Onderwerp | Antwoord |
|-----------|----------|
| Geweld, angst, seks, naaktheid, grof taalgebruik, drugs, alcohol, tabak, gokken, wedstrijden | None |
| Medische of welzijnsonderwerpen | None. Vragen gaan over het dagelijks leven, niet over gezondheid |
| Onbeperkte toegang tot het web | No |
| Door gebruikers gemaakte inhoud die anderen zien, chat, sociale functies | No. Antwoorden blijven op het toestel; delen gaat alleen via het deelmenu en alleen de vraag |
| Ouderlijk toezicht, leeftijdscontrole in de app | No |
| Advertenties | No |
| Verwachte uitkomst | 4+ |

**Kids-categorie:** nee (zie `docs/ABONNEMENT-EN-WINKELS.md` §2: de app is voor ouders, samen met het gezin).

**App Review Information:**

- Sign-in required: **No**.
- Contact: je naam, telefoonnummer en sameday.familyapp@gmail.com (je telefoonnummer ziet alleen Apple).
- Notes (Engels, plakken):

```text
SameDay is a family conversation app for parents to use together with their family at the table. No account or sign-in is needed: accept the terms on the welcome screen, add one or more family members (a nickname is enough), and the question of the day appears.

In this build, cloud features are switched off: family data stays in local storage on the device.

- Notifications: local reminders only, requested during onboarding after the user taps "Yes, remind us". They can be skipped.
- Microphone and speech recognition: optional, only requested when the user taps the microphone button under an answer. Recognition is requested on-device (requiresOnDeviceRecognition); no audio is stored. The button is hidden on devices that cannot recognise speech on-device.
- Backup: the user can create a backup file and save it wherever they choose via the share sheet. We never receive it.

Subscription: one auto-renewable subscription, "sameday_monthly" (€3.99/month, 2-week free trial as an App Store introductory offer). The family's first conversation (one evening) is free. After that, without a subscription, tapping "Start the conversation" opens the subscription screen. It shows the price, trial, renewal and how to cancel, with links to the Terms and Privacy Policy, plus "Restore purchases". Memories always stay viewable, exportable and deletable without a subscription. The subscription can also be reached from Settings > Subscription. Purchase status is read on-device through StoreKit only; there is no account and no server.

The app has no ads and is not in the Kids category.
```

**TestFlight-testinformatie** (voor externe testers): *Beta App Description* = de promotietekst; *Feedback Email* = sameday.familyapp@gmail.com; *What to Test*: "Eerste stappen, de vraag van vandaag aan tafel, inspreken, herinneringen en een back-up maken en terugzetten."

## 7. Testen op je iPhone vóór je indient

Met de TestFlight-build, zoals de Android-test in `docs/TESTPLAN.md`:

- [ ] Eerste stappen, herinnering aan en uit, melding komt op het gekozen tijdstip.
- [ ] Inspreken: toestemming geven en weigeren; in **vliegtuigmodus** werkt het nog (anders klopt het privacylabel niet); taal die niet op de iPhone staat.
- [ ] Back-up maken op de iPhone, wissen, terugzetten. Daarna een back-up van je Android-telefoon terugzetten op de iPhone en andersom.
- [ ] Na een iCloud-back-up en herstel op een **ander** toestel opent de app zonder gegevens (de sleutel gaat niet mee). Dan klopt de zin in de privacyverklaring; zo niet, meld het mij. Dit mag ook later, maar vóór de openbare release.
- [ ] Delen van een vraag als tekst en als kaart; export.
- [ ] Kleine iPhone (SE) en grote tekst.

## 8. Na goedkeuring

- Kies bij *Version Release* **Manually release this version**, zodat jij bepaalt wanneer SameDay echt in de winkel staat.
- Pas na de release komt de App Store-link in `src/config/links.ts` (zie `CLAUDE.md`). Niet eerder.
- Werk `docs/APP-FUNCTIONALITEITEN.md` en `docs/WIJZIGINGEN.md` bij, zodat de Social Media Manager weet dat de app op iPhone beschikbaar is.
