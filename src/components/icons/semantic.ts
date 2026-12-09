import type { QuestionCategory } from '@/domain/types';
import type { IconName } from './SameDayIcon';

/** Pictogram per question category, used in pills, chips and memories. */
export const CATEGORY_ICONS: Record<QuestionCategory, IconName> = {
  gratitude: 'gratitude',
  feelings: 'feelings',
  dreams: 'dreams',
  family: 'family',
  imagination: 'wand',
  values: 'compass',
  memories: 'photo',
  future: 'sprout',
  humor: 'laugh',
  dilemmas: 'compare',
  favorites: 'star',
  knowing: 'hug',
  world: 'globe',
  statements: 'chat',
  holidays: 'gift',
  special: 'cake',
};
