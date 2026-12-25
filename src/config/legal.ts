/**
 * Privacy statement and terms: who is responsible, the version and its date.
 * Used by the app (src/app/legal.tsx) and the public pages (scripts/site/build.mts),
 * so both always show the same text. Raise the version and the date with every
 * change in substance to the legal.* texts, then run npm run site:build.
 */
export const LEGAL = {
  /** Controller: shown as "SameDay, a project by <name>". */
  controllerName: 'Yvo van der Tol',
  version: '1.6',
  /** Date of the last change in substance, YYYY-MM-DD. */
  updated: '2026-12-24',
} as const;

export const PRIVACY_SECTIONS = [
  'pShort', 'pWho', 'pRole', 'pLocal', 'pLeave', 'pSpeech', 'pBackup', 'pProvide', 'pMail', 'pPlay', 'pApple', 'pExpo', 'pSite',
  'pBalance', 'pRetention', 'pSecurity', 'pEdit', 'pChildren', 'pKids', 'pRights', 'pComplaint', 'pChanges',
] as const;

export const TERMS_SECTIONS = [
  'tWhat', 'tBeta', 'tHelp', 'tContent', 'tBackup', 'tSubscription', 'tIp', 'tLiability', 'tChanges', 'tLaw', 'tContact',
] as const;

/** Values for the {placeholders} in the legal.* texts. */
export const legalVars = (email: string) => ({
  email,
  name: LEGAL.controllerName,
  version: LEGAL.version,
  date: LEGAL.updated,
});
