/**
 * Builds the public pages for the store listings from the same texts as the app
 * (src/i18n/dictionaries → legal.*), so they never drift apart:
 *
 *   site/privacy/index.html   privacy statement, 8 languages
 *   site/terms/index.html     terms of use, 8 languages
 *   site/fonts/*.ttf          brand fonts, with their licence (OFL-*.txt)
 *
 *   npm run site:build        write the files
 *   npm run site:check        fail if they are out of date (also part of npm test)
 *
 * Both texts are drafts until legally reviewed; the page says so, like the app.
 * Controller, version and date come from src/config/legal.ts, the contact address from src/config/links.ts.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { LEGAL, legalVars, PRIVACY_SECTIONS, TERMS_SECTIONS } from '@/config/legal';
import { LINKS } from '@/config/links';
import { dictionaries } from '@/i18n';
import type { Locale } from '@/i18n/locales';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const ORDER: Locale[] = ['nl', 'en', 'de', 'fr', 'es', 'it', 'pt', 'tr'];
const NATIVE: Record<Locale, string> = {
  nl: 'Nederlands', en: 'English', de: 'Deutsch', fr: 'Français', es: 'Español', it: 'Italiano', pt: 'Português', tr: 'Türkçe',
};
const LABELS: Record<Locale, { updated: string; controller: string; contact: string; missing: string; project: string }> = {
  nl: { updated: 'Laatst bijgewerkt', controller: 'Verantwoordelijke', contact: 'Contact', missing: 'wordt aangevuld', project: 'SameDay, een project van {name}' },
  en: { updated: 'Last updated', controller: 'Controller', contact: 'Contact', missing: 'to be added', project: 'SameDay, a project by {name}' },
  de: { updated: 'Zuletzt aktualisiert', controller: 'Verantwortlich', contact: 'Kontakt', missing: 'folgt', project: 'SameDay, ein Projekt von {name}' },
  fr: { updated: 'Dernière mise à jour', controller: 'Responsable', contact: 'Contact', missing: 'à compléter', project: 'SameDay, un projet de {name}' },
  es: { updated: 'Última actualización', controller: 'Responsable', contact: 'Contacto', missing: 'pendiente', project: 'SameDay, un proyecto de {name}' },
  it: { updated: 'Ultimo aggiornamento', controller: 'Titolare', contact: 'Contatto', missing: 'da completare', project: 'SameDay, un progetto di {name}' },
  pt: { updated: 'Última atualização', controller: 'Responsável', contact: 'Contacto', missing: 'a completar', project: 'SameDay, um projeto de {name}' },
  tr: { updated: 'Son güncelleme', controller: 'Sorumlu', contact: 'İletişim', missing: 'eklenecek', project: 'SameDay, {name} tarafından yürütülen bir proje' },
};
const DOCS = {
  privacy: { title: 'privacyStatement', intro: 'privacyIntro', sections: PRIVACY_SECTIONS },
  terms: { title: 'terms', intro: 'termsIntro', sections: TERMS_SECTIONS },
} as const;
const FONTS = {
  'fraunces-600.ttf': 'node_modules/@expo-google-fonts/fraunces/600SemiBold/Fraunces_600SemiBold.ttf',
  'inter-400.ttf': 'node_modules/@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf',
  'inter-600.ttf': 'node_modules/@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf',
};

type Config = typeof LEGAL;
const vars = legalVars(LINKS.contactEmail);
const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? vars[k as keyof typeof vars] : m));
/** A body: paragraphs on new lines, bullet lists for lines starting with •. */
function body(text: string): string {
  const lines = fill(text).split('\n');
  const out: string[] = [];
  let list: string[] = [];
  const flush = () => { if (list.length) out.push(`    <ul>${list.map((li) => `<li>${esc(li)}</li>`).join('')}</ul>`); list = []; };
  for (const line of lines) {
    if (line.startsWith('• ')) list.push(line.slice(2));
    else { flush(); out.push(`    <p>${esc(line)}</p>`); }
  }
  flush();
  return out.join('\n');
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function page(doc: keyof typeof DOCS, cfg: Config): string {
  const d = DOCS[doc];
  const colors = JSON.parse(fs.readFileSync(path.join(root, 'brand/tokens.json'), 'utf8')).colors as Record<string, string>;
  const logo = fs.readFileSync(path.join(root, 'brand/logo/svg/sameday-horizontal-on-light.svg'), 'utf8');
  const other = doc === 'privacy' ? 'terms' : 'privacy';
  const sections = ORDER.map((l) => {
    const dict = dictionaries[l] as any;
    const lab = LABELS[l];
    const value = (v: string, mail = false) =>
      v ? (mail ? `<a href="mailto:${esc(v)}">${esc(v)}</a>` : esc(v)) : `<em>${lab.missing}</em>`;
    return `
  <section id="${l}" lang="${l}">
    <h2>${esc(dict.settings[d.title])}</h2>
    <div class="concept"><strong>${esc(dict.settings.concept)}</strong><br>${esc(dict.legal[d.intro])}</div>
${d.sections.map((s) => `    <h3>${esc(dict.legal[`${s}Title`])}</h3>\n${body(dict.legal[`${s}Body`])}`).join('\n')}
    <dl>
      <dt>${lab.controller}</dt><dd>${value(cfg.controllerName ? lab.project.replace('{name}', cfg.controllerName) : '')}</dd>
      <dt>${lab.contact}</dt><dd>${value(LINKS.contactEmail, true)}</dd>
      <dt>${lab.updated}</dt><dd>${esc(cfg.updated)}</dd>
    </dl>
    <p class="other"><a href="../${other}/#${l}">${esc(dict.settings[DOCS[other].title])}</a></p>
  </section>`;
  }).join('\n');
  return `<!DOCTYPE html>
<!-- Gegenereerd door scripts/site/build.mts – niet met de hand aanpassen (npm run site:build). -->
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>SameDay – ${esc(dictionaries.nl.settings[d.title])} / ${esc(dictionaries.en.settings[d.title])}</title>
<style>
@font-face { font-family: 'Fraunces'; font-weight: 600; src: url('../fonts/fraunces-600.ttf') format('truetype'); }
@font-face { font-family: 'Inter'; font-weight: 400; src: url('../fonts/inter-400.ttf') format('truetype'); }
@font-face { font-family: 'Inter'; font-weight: 600; src: url('../fonts/inter-600.ttf') format('truetype'); }
body { margin: 0; background: ${colors.background}; color: ${colors.ink}; font: 17px/1.6 'Inter', system-ui, sans-serif; }
main { max-width: 680px; margin: 0 auto; padding: 32px 24px 64px; }
header svg { width: 200px; height: auto; display: block; }
nav { display: flex; flex-wrap: wrap; gap: 8px; margin: 24px 0 8px; }
nav a { padding: 6px 14px; border: 1px solid ${colors.line}; border-radius: 999px; background: ${colors.surface}; color: ${colors.inkSoft}; text-decoration: none; font-size: 15px; }
section { margin-top: 40px; padding-top: 8px; border-top: 1px solid ${colors.line}; }
h2 { font-family: 'Fraunces', Georgia, serif; font-weight: 600; font-size: 32px; line-height: 1.2; margin: 24px 0 16px; }
h3 { font-size: 17px; font-weight: 600; margin: 24px 0 4px; }
p { margin: 0 0 8px; color: ${colors.inkSoft}; }
ul { margin: 0 0 8px; padding-left: 20px; color: ${colors.inkSoft}; }
.concept { background: ${colors.ochreSoft}; border-radius: 16px; padding: 16px 20px; color: ${colors.inkSoft}; font-size: 15px; }
dl { display: grid; grid-template-columns: max-content 1fr; gap: 4px 16px; margin: 32px 0 0; font-size: 15px; }
dt { color: ${colors.inkMuted}; } dd { margin: 0; color: ${colors.inkSoft}; }
a { color: ${colors.ink}; }
.other { margin-top: 16px; font-size: 15px; }
</style>
</head>
<body>
<main>
  <header>${logo}</header>
  <nav>${ORDER.map((l) => `<a href="#${l}" lang="${l}">${NATIVE[l]}</a>`).join('')}</nav>
${sections}
  <footer class="other">Fonts: Fraunces (<a href="../fonts/OFL-fraunces.txt">SIL Open Font License 1.1</a>) · Inter (<a href="../fonts/OFL-inter.txt">SIL Open Font License 1.1</a>)</footer>
</main>
</body>
</html>
`;
}

export function render(): Record<string, string | Buffer> {
  const cfg: Config = LEGAL;
  const files: Record<string, string | Buffer> = {
    'site/privacy/index.html': page('privacy', cfg),
    'site/terms/index.html': page('terms', cfg),
  };
  for (const [name, src] of Object.entries(FONTS)) files[`site/fonts/${name}`] = fs.readFileSync(path.join(root, src));
  // The SIL OFL asks for the copyright notice and licence to travel with the fonts.
  for (const family of ['fraunces', 'inter'])
    files[`site/fonts/OFL-${family}.txt`] = fs.readFileSync(path.join(root, `node_modules/@expo-google-fonts/${family}/LICENSE_FONT`));
  return files;
}

export function outdated(): string[] {
  return Object.entries(render())
    .filter(([f, content]) => {
      const p = path.join(root, f);
      return !fs.existsSync(p) || !fs.readFileSync(p).equals(Buffer.from(content as any));
    })
    .map(([f]) => f);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv.includes('--check')) {
    const stale = outdated();
    if (stale.length) {
      console.error(`Openbare pagina's niet actueel: ${stale.join(', ')}. Draai npm run site:build.`);
      process.exit(1);
    }
    console.log("Openbare pagina's actueel.");
  } else {
    for (const [f, content] of Object.entries(render())) {
      fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
      fs.writeFileSync(path.join(root, f), content);
    }
    console.log("Openbare pagina's gemaakt in site/.");
  }
}
