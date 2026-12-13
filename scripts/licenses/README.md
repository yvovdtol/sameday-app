# Licentieoverzicht

`src/content/licenses.json` wordt gemaakt door `npm run licenses:build` en in de app getoond onder Instellingen → Licenties.

`packages.json` bevat de pakketten die in de Android-app zitten. Opnieuw bepalen na een nieuwe of verwijderde afhankelijkheid:

1. Maak de bundel met een bronkaart: `npx expo export --platform android --source-maps --output-dir /tmp/sameday-export`.
2. Neem elke pakketnaam over uit de `sources` van de bronkaart (`_expo/static/js/android/*.hbc.map`). Dat is het deel na `node_modules/`.
3. Voeg de native modules toe uit `npx expo-modules-autolinking resolve -p android --json`.
4. Draai `npm run licenses:build`.

`npm test` faalt als een afhankelijkheid uit `package.json` ontbreekt, of als `licenses.json` niet meer klopt met `node_modules`.

Nog niet opgenomen: de native Android-bibliotheken (AndroidX, Firebase, Hermes, Fresco, OkHttp, Yoga en andere). De app noemt die alleen in het algemeen. Een volledige lijst vraagt een stap in de Gradle-build; dat staat open in `docs/LICENTIES.md`.
