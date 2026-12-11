/**
 * What is shared when a family shares a question: the question itself and an
 * invitation to SameDay. Never answers, names, ages, highlights or other
 * family details: the functions below only receive the question text.
 */
export interface ShareTexts {
  intro: string;
  invite: string;
  inviteLink: string; // contains {url}
  slogan: string;
}

export function shareMessage(question: string, texts: ShareTexts, downloadUrl: string | null): string {
  const invite = downloadUrl ? texts.inviteLink.replace('{url}', downloadUrl) : texts.invite;
  return `${texts.intro}\n\n“${question}”\n\n${invite}\n\nSameDay · ${texts.slogan}`;
}
