# Drie Reel-concepten

> Data en scènes: `content/reels.json`. Storyboards en stille previewvideo's: `output/reels/R*/`.
> Status: **concept**, ter goedkeuring. Muziek kiest de eigenaar bij publicatie uit de Instagram-audiobibliotheek (licentie van Instagram, geen losse muziekbestanden in de repository).

Alle drie zijn **puur typografisch en met de Brand Kit gemaakt**: geen mensen, geen kinderen in beeld, geen antwoorden. Daardoor zijn ze 100% in huisstijl, onbeperkt te herhalen en zonder privacyvragen.

## R1 – Same question, a year later (± 19 s, pijler: The SameDay way)

| # | Beeld | Tijd |
|---|-------|------|
| 1 | Tafelscène, "Same table." | 2,5 s |
| 2 | "Same question." + *What makes someone a good friend?* | 3,5 s |
| 3 | **2026** – "Everyone answers in their own way." | 3 s |
| 4 | **2027** – "The question comes back." | 3 s |
| 5 | Dezelfde vraag op terracotta-vlak: "A little older." | 3,5 s |
| 6 | Tafelscène met de slogan | 3 s |
| 7 | Volledig officieel logo (met slogan), "Follow for a question a day." | 2,5 s |

- **Haak:** de eerste twee woorden van de slogan; herkenbaar en rustig.
- **Waarom:** legt in 20 seconden uit wat SameDay uniek maakt, zonder functies te beloven die nog niet bestaan (de jaarlijkse terugkeer en "Toen en nu" zijn ✅; de onthulling "Een beetje ouder." in de app is 🟡 en wordt dus niet getoond als scherm).
- **Overgang:** zachte fade.

## R2 – Would you rather: dinner edition (± 25 s, pijler: Play at the table)

| # | Beeld | Tijd |
|---|-------|------|
| 1 | "Would you rather…" – Dinner edition | 2,5 s |
| 2–6 | Vijf dilemma's uit de bibliotheek, elk met twee kaarten en pictogrammen | 5 × 4 s |
| 7 | "Now ask why." | 2,5 s |
| 8 | Volledig officieel logo (met slogan) | 2,5 s |

- **Haak:** "Pause and pick a side" maakt kijken interactief; mensen pauzeren, kiezen en reageren.
- **Serie:** elke vrijdag een nieuwe set. De bibliotheek heeft genoeg dilemma's en stellingen voor een wisselend aanbod; de generator kan sets samenstellen.
- **Overgang:** schuiven naar links, als het doorbladeren van kaarten.

## R3 – Keep talking a little longer (± 19 s, pijler: Question sets)

| # | Beeld | Tijd |
|---|-------|------|
| 1 | "The first answer is rarely the whole story." | 3 s |
| 2 | *When did you last feel really brave?* | 3,5 s |
| 3–5 | De drie vervolgvragen verschijnen één voor één | 2,5 + 2,5 + 3,5 s |
| 6 | Tafelscène: "Small conversations. Big memories." | 3 s |
| 7 | Volledig officieel logo (met slogan) | 2,5 s |

- **Haak:** een herkenbaar inzicht voor ouders ("het eerste antwoord is zelden het hele verhaal").
- **Waarom:** laat de ✅-functie "Praat nog even verder" zien als gespreksidee, zonder het als appscherm te tonen.
- **Optioneel:** voice-over door de eigenaar. Een AI-stem alleen met vermelding.

## Productie

- `node social-media/generator/render.mjs reels` maakt per Reel: losse frames (1080×1920), een storyboard en een stille mp4-preview met overgangen.
- **Volgende stap (fase 2):** echte animatie (woorden die verschijnen, stoelen die rond de tafel oplichten) door de HTML-sjablonen met CSS-animaties op te nemen met Playwright en met ffmpeg muziekvrij te exporteren. Muziek blijft een keuze bij publicatie.
- **Veilige zones:** bovenaan en onderaan 250 px vrij voor de Instagram-interface; de tekst staat in het midden.
