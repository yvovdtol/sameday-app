import { Redirect } from 'expo-router';
import { canAddMoments, inFirstConversation } from '@/domain/access';
import { useApp } from '@/state/AppProvider';
import { todayISO } from '@/utils/date';

/**
 * New moments (answers, highlights, an added evening) need the free beta or an
 * active subscription (docs/PROJECTBESLUITEN.md V6). The family's first
 * conversation is free; after that, without a subscription, the screen shows
 * the subscription screen instead. Viewing, exporting, backing up and deleting
 * memories never pass through here. While the store has not answered yet,
 * nothing is blocked.
 */
export function useMomentsGate(): React.ReactElement | null {
  const { access, accessLoading, data } = useApp();
  if (accessLoading || canAddMoments(access) || inFirstConversation(data, todayISO())) return null;
  return <Redirect href="/subscribe" />;
}
