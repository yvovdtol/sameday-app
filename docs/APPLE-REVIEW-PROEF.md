# Tekst voor Apple: eigen proef van 14 dagen vóór het abonnement

> **Concept, nog niet verstuurd.** Gebruik dit pas als het abonnement in de app is gebouwd en aan staat (`src/config/commerce.ts`). Pas de tekst aan als de app dan anders werkt. Zie `docs/PROJECTBESLUITEN.md` §5 en `docs/ABONNEMENT-EN-WINKELS.md` §6, vraag 1.

## Waar en wanneer

- **Bij de eerste inzending met abonnement:** plak de Engelse tekst in App Store Connect → de app → de versie → **App Review Information → Notes**.
- **Optioneel eerder:** stel de vraag vooraf via App Store Connect → **Contact Us** (onderwerp *App Review*). Een antwoord daar is geen garantie: de controle van de echte inzending beslist.
- Voeg bij de inzending een kort schermfilmpje toe: eerste start, de proef, de melding na 14 dagen, "Aankopen herstellen", en dat herinneringen zonder abonnement zichtbaar blijven.
- Zet in de notities een manier waarop de controleur dag 15 kan zien. Bijvoorbeeld een testinstelling die alleen in de reviewbuild werkt en die we nog moeten bouwen.

## Tekst (Engels, voor de controleur)

> **Free trial and subscription in SameDay**
>
> SameDay is a family conversation app. It has no user accounts and no ads, and all family data is stored only on the device.
>
> **How access works**
> - **First 14 days, free:** on first launch, the app gives full access for 14 days. No purchase, payment details or Apple ID sign-in are required. The length of the trial is shown on the first screens and in the app's settings.
> - **After 14 days:** the app shows a screen offering one auto-renewable subscription: "SameDay", €3.99 per month. It is purchased with In-App Purchase (StoreKit). The screen shows the following before purchase:
>   - the price and the period;
>   - that the subscription renews automatically until cancelled;
>   - how to cancel;
>   - links to our Terms and Privacy Policy.
>
>   Nothing is charged unless the user confirms the purchase in Apple's payment sheet.
> - **Restore Purchases** is available on the subscription screen and in Settings.
> - **Without a subscription after the trial:** the family can still view, export, back up and delete everything they recorded. Only adding new answers and the conversation features need the subscription. No data is ever deleted automatically.
>
> **Why the trial starts in the app:** families want to try the app at the dinner table together before deciding. Many do not want to enter payment details up front. We understand that guideline 3.1.1 describes free time-based trials for non-subscription apps, and that 3.1.2 describes App Store free trials (introductory offers) for subscriptions.
>
> Our trial unlocks the same content that the subscription unlocks, for a clearly stated period. After that period, access continues only through In-App Purchase. If you prefer that we use an App Store introductory offer instead, please let us know and we will change it.
>
> **For review:** [describe how the reviewer can reach day 15, e.g. a review-only setting, once built].
>
> The app is not in the Kids category. Purchases are never offered on screens meant for children.
>
> Contact: sameday.familyapp@gmail.com

## Nederlandse vertaling (voor jou)

> **Gratis proef en abonnement in SameDay**
>
> SameDay is een gespreksapp voor gezinnen, zonder account en zonder reclame. Alle gezinsgegevens staan alleen op het toestel.
>
> - **De eerste 14 dagen gratis:** bij de eerste start alles beschikbaar, zonder aankoop, betaalgegevens of inloggen met een Apple ID. De duur staat op de eerste schermen en in de instellingen.
> - **Na 14 dagen:** een scherm met één automatisch verlengend abonnement, € 3,99 per maand, via In-App Purchase. Vóór de aankoop toont het scherm:
>   - de prijs en de periode;
>   - dat het abonnement automatisch verlengt tot je opzegt;
>   - hoe je opzegt;
>   - links naar de voorwaarden en de privacyverklaring.
>
>   Er wordt pas betaald na bevestiging in het betaalscherm van Apple.
> - **"Aankopen herstellen"** staat op het abonnementsscherm en in Instellingen.
> - **Zonder abonnement na de proef:** herinneringen blijven te bekijken, te exporteren, te back-uppen en te wissen. Alleen nieuwe antwoorden en de gespreksfuncties vragen een abonnement. Er wordt nooit automatisch iets gewist.
> - **Waarom de proef in de app begint:** gezinnen willen eerst samen aan tafel proberen, en veel van hen willen niet vooraf betaalgegevens invullen. We weten dat richtlijn 3.1.1 een proef in de app noemt voor apps zonder abonnement, en 3.1.2 de proef van de App Store voor abonnementen. Onze proef geeft voor een duidelijke periode toegang tot hetzelfde als het abonnement; daarna alleen via In-App Purchase. Wil Apple liever de proef van de App Store, dan passen we dat aan.
> - Niet in de Kids-categorie; geen aankopen op schermen voor kinderen.

## Te controleren vóór verzenden

- [ ] Klopt alles nog met de app zoals die dan werkt? Denk aan de prijs, de tekst op het abonnementsscherm, "Aankopen herstellen" en de functies zonder abonnement.
- [ ] Zijn de voorwaarden (commerciële versie) en de privacyverklaring met het abonnement online?
- [ ] Is de manier voor de controleur om dag 15 te zien gebouwd en beschreven?
- [ ] Staan de prijs en de beschrijving van het abonnement goed in App Store Connect?
