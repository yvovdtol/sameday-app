import { useMemo } from 'react';
import { activeMembers, peopleOf } from '@/domain/family';
import {
  activeHoliday,
  isQuestionDay,
  nextQuestionDay,
  questionForDay,
  speakingOrder,
  upcomingHolidays,
} from '@/domain/questionEngine';
import { todayISO } from '@/utils/date';
import { useApp } from './AppProvider';

/** Everything the Today screen and the answer flow need for tonight. */
export function useToday() {
  const { data } = useApp();
  const today = todayISO();
  const family = data.family;

  return useMemo(() => {
    const members = activeMembers(family);
    const daily = questionForDay(today, family, data.settings, data.entries, {
      overrides: data.questionOverrides,
      specialDays: data.specialDays,
    });
    const entry = data.entries.find((e) => e.date === today);
    const all = peopleOf(entry, family?.members ?? []);
    const order = entry
      ? entry.speakingOrder
          .map((id) => all.find((m) => m.id === id))
          .filter((m): m is NonNullable<typeof m> => !!m)
      : speakingOrder(members, today, 0, data.entries);
    // A moment of the year shows like a holiday, but only on the day itself.
    const holiday = activeHoliday(today, data.settings) ?? (daily.reason === 'holiday' ? daily.holiday ?? null : null);
    const upcoming = upcomingHolidays(today, data.settings).filter((u) => u.holiday.id !== holiday?.id);
    // Skipped turns are stored as empty answers, so length counts completed turns.
    const answeredCount = entry?.answers.length ?? 0;
    const turns = entry ? entry.speakingOrder.length : members.length;
    return {
      today,
      daily,
      // Once tonight's entry exists, its question is the source of truth.
      questionId: entry?.questionId ?? daily.question.id,
      entry,
      members,
      order,
      holiday,
      upcoming: upcoming[0],
      isQuestionDay: isQuestionDay(today, data.settings.days),
      nextQuestionDay: nextQuestionDay(today, data.settings.days),
      complete: !!entry && turns > 0 && answeredCount >= turns,
      started: !!entry,
    };
  }, [today, family, data.settings, data.entries, data.questionOverrides, data.specialDays]);
}
