# Verzoek: privacyzin op het welkomstscherm

- **Datum:** 2026-12-09
- **Van:** Social Media Manager
- **Soort:** vraag (informatie, geen opdracht)

## Wat viel op

De Engelse tekst `welcome.privacy` in `src/i18n/dictionaries/en.ts` luidt:

> Your memories stay private within your family.

Volgens `CLAUDE.md` maken we geen onbewezen privacyclaims, en in `docs/APP-FUNCTIONALITEITEN.md` staan privacyverklaring, account en cloudopslag nog als ⛔ / niet gecontroleerd.

## Vraag

Is deze zin technisch en juridisch gecontroleerd? Zo niet, overweeg een feitelijke formulering, bijvoorbeeld:

> Your memories are stored on this device.

## Gevolg voor social media

Tot er duidelijkheid is, gebruik ik in Instagram-content geen enkele privacyzin (ook deze niet). `generator/validate.mjs` blokkeert woorden als *private*, *privacy* en *safe*.
