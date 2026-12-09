import type { IconName, IconTone } from '@/components/icons/SameDayIcon';
import { toneOf } from '@/components/icons/SameDayIcon';
import type { AvatarId, AvatarTone, FamilyMember } from '@/domain/types';

/**
 * Personal avatars for family members, drawn from the SameDay pictograms.
 * Each member picks one (or just their initial) and optionally a colour.
 *
 * To add an avatar: add the pictogram name to a group below and its name to
 * every dictionary (`avatarNames.<name>`).
 */
export const AVATAR_GROUPS = {
  animals: ['cat', 'dog', 'rabbit', 'fox', 'owl', 'bird', 'turtle', 'whale', 'fish', 'butterfly', 'bee', 'snail', 'hedgehog', 'frog', 'ladybug', 'penguin', 'duck'],
  nature: ['flower', 'sunflower', 'tulip', 'leaf', 'tree', 'sprout', 'mushroom', 'cactus', 'acorn', 'shell', 'mountain', 'waves'],
  sky: ['sun', 'moon', 'star', 'rainbow', 'cloud', 'snowflake', 'sparkle', 'sunCloud'],
  food: ['apple', 'pear', 'strawberry', 'cherry', 'banana', 'lemon', 'watermelon', 'avocado', 'carrot', 'broccoli', 'donut', 'iceCream', 'cookie', 'pizza'],
  play: ['ball', 'racket', 'bike', 'kite', 'guitar', 'music', 'palette', 'rocket', 'paperPlane', 'boat', 'drum', 'blocks', 'crayon', 'yoyo'],
  symbols: ['heart', 'crown', 'key', 'idea', 'feather', 'compass', 'puzzle', 'dice'],
} as const satisfies Record<string, readonly IconName[]>;

export type AvatarGroup = keyof typeof AVATAR_GROUPS;
export type AvatarPictogram = (typeof AVATAR_GROUPS)[AvatarGroup][number];

export const AVATAR_GROUP_NAMES = Object.keys(AVATAR_GROUPS) as AvatarGroup[];
export const AVATAR_PICTOGRAMS: AvatarPictogram[] = AVATAR_GROUP_NAMES.flatMap((g) => [...AVATAR_GROUPS[g]]);

/** The "just my initial" option. */
export const INITIAL_AVATAR = 'initial';

export const AVATAR_TONES: AvatarTone[] = ['terracotta', 'ochre', 'sage', 'sky', 'rose', 'plum'];

export const isPictogramAvatar = (id: AvatarId): id is AvatarPictogram =>
  (AVATAR_PICTOGRAMS as string[]).includes(id);

export function groupOf(id: AvatarId): AvatarGroup {
  return AVATAR_GROUP_NAMES.find((g) => (AVATAR_GROUPS[g] as readonly string[]).includes(id)) ?? 'animals';
}

/** Colour of a member's avatar: their own choice, else the pictogram's tone. */
export function avatarTone(member: Pick<FamilyMember, 'avatar' | 'avatarTone'>): AvatarTone {
  if (member.avatarTone) return member.avatarTone;
  if (isPictogramAvatar(member.avatar)) return toneOf(member.avatar) as IconTone;
  return 'terracotta';
}

/** A pleasant default for a new member, avoiding avatars already in the family. */
export function suggestAvatar(taken: AvatarId[]): AvatarId {
  const free = AVATAR_PICTOGRAMS.filter((a) => !taken.includes(a));
  const pool = free.length > 0 ? free : AVATAR_PICTOGRAMS;
  return pool[(taken.length * 7) % pool.length];
}
