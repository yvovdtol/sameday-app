import AsyncStorage from '@react-native-async-storage/async-storage';
import type { QuestionFeedback } from '@/domain/types';
import { getSupabase } from '@/services/supabase/client';

/**
 * Anonymous, aggregated question feedback.
 *
 * Only a question id and a +1/−1 change of its up/down totals ever leave the
 * phone: no answers, names, ages, family id, account id or dates. Changes are
 * merged per question in a small local outbox and sent as totals, so a
 * changed vote moves one count from "up" to "down" instead of adding a vote.
 *
 * NOT YET ACTIVE: nothing is sent while the app has no cloud connection
 * (Supabase not configured). Technical and legal review still needed before
 * this is switched on in a public release.
 */
const KEY = 'sameday:feedback-outbox:v1';

export interface FeedbackDelta {
  up: number;
  down: number;
}

/** The change in totals when a vote goes from `prev` to `next`. */
export function feedbackDelta(prev: QuestionFeedback | undefined, next: QuestionFeedback | undefined): FeedbackDelta {
  const v = (f: QuestionFeedback | undefined, kind: QuestionFeedback) => (f === kind ? 1 : 0);
  return { up: v(next, 'up') - v(prev, 'up'), down: v(next, 'down') - v(prev, 'down') };
}

/** Add a change to the outbox (merged per question) and try to send it. */
export async function queueFeedback(questionId: string, delta: FeedbackDelta, allowed: boolean): Promise<void> {
  if (!allowed || (delta.up === 0 && delta.down === 0)) return;
  const box = await readOutbox();
  const cur = box[questionId] ?? { up: 0, down: 0 };
  box[questionId] = { up: cur.up + delta.up, down: cur.down + delta.down };
  if (box[questionId].up === 0 && box[questionId].down === 0) delete box[questionId];
  await AsyncStorage.setItem(KEY, JSON.stringify(box));
  await flushFeedback();
}

/** Forget unsent feedback (when the family switches sharing off). */
export async function clearFeedbackOutbox(): Promise<void> {
  await AsyncStorage.removeItem(KEY);
}

/** Send what is waiting; whatever fails stays in the outbox for next time. */
export async function flushFeedback(): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) return;
  const box = await readOutbox();
  for (const [questionId, d] of Object.entries(box)) {
    const { error } = await supabase.rpc('record_question_feedback', {
      p_question_id: questionId,
      p_up: Math.max(-1, Math.min(1, d.up)),
      p_down: Math.max(-1, Math.min(1, d.down)),
    });
    if (error) return;
    delete box[questionId];
    await AsyncStorage.setItem(KEY, JSON.stringify(box));
  }
}

async function readOutbox(): Promise<Record<string, FeedbackDelta>> {
  try {
    const raw = await AsyncStorage.getItem(KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}
