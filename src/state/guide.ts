import { useMemo } from 'react';
import { guideDone, guideReplay, guideRestart, guideShows, guideStop } from '@/domain/guide';
import type { GuideStep } from '@/domain/types';
import { useApp } from './AppProvider';

/** The step-by-step explanation: what to show, and marking parts as shown. */
export function useGuide() {
  const { data, actions } = useApp();
  const guide = data.settings.guide;
  return useMemo(
    () => ({
      state: guide,
      /** Whether the whole explanation is still on (not stopped). */
      on: !!guide && !guide.off,
      shows: (step: GuideStep) => guideShows(guide, step),
      done: (step: GuideStep) => actions.updateSettings({ guide: guideDone(guide, step) }),
      stop: () => actions.updateSettings({ guide: guideStop(guide) }),
      restart: () => actions.updateSettings({ guide: guideRestart() }),
      replay: (step: GuideStep) => actions.updateSettings({ guide: guideReplay(guide, step) }),
    }),
    [guide, actions],
  );
}
