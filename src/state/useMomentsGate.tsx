import { Redirect } from 'expo-router';
import { canAddMoments } from '@/domain/access';
import { useApp } from '@/state/AppProvider';

/**
 * New moments (answers, highlights, an added evening) need the free beta or an
 * active subscription (docs/PROJECTBESLUITEN.md V6). Without one, the screen
 * shows the subscription screen instead. Viewing, exporting, backing up and
 * deleting memories never pass through here. While the store has not answered
 * yet, nothing is blocked.
 */
export function useMomentsGate(): React.ReactElement | null {
  const { access, accessLoading } = useApp();
  if (accessLoading || canAddMoments(access)) return null;
  return <Redirect href="/subscribe" />;
}
