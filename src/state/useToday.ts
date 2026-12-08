import { useMemo } from 'react';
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
    const members = family?.members ?? [];
    const daily = questionForDay(today, family, data.settings, data.entries);
    const entry = data.entries.find((e) => e.date === today);
    const order = entry
      ? entry.speakingOrder
          .map((id) => members.find((m) => m.id === id))
          .filter((m): m is NonNullable<typeof m> => !!m)
      : speakingOrder(members, today);
    const holiday = activeHoliday(today, data.settings);
    const upcoming = upcomingHolidays(today, data.settings).filter((u) => u.holiday.id !== holiday?.id);
    // Skipped turns are stored as empty answers, so length counts completed turns.
    const answeredCount = entry?.answers.length ?? 0;
    return {
      today,
      daily,
      // Once tonight's entry exists, its question is the source of truth.
      questionId: entry?.questionId ?? daily.question.id,
      entry,
      order,
      holiday,
      upcoming: upcoming[0],
      isQuestionDay: isQuestionDay(today, data.settings.frequency),
      nextQuestionDay: nextQuestionDay(today, data.settings.frequency),
      complete: !!entry && answeredCount >= members.length && members.length > 0,
      started: !!entry,
    };
  }, [today, family, data.settings, data.entries]);
}
