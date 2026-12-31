import { Redirect } from 'expo-router';
import { useState } from 'react';
import { canAddMoments, inFirstConversation } from '@/domain/access';
import { useApp } from '@/state/AppProvider';
import { todayISO } from '@/utils/date';

/**
 * New moments (answers, highlights, an added evening) need the free beta or an
 * active subscription (docs/PROJECTBESLUITEN.md V6). The family's first
 * conversation is free; after that, without a subscription, the screen shows
 * the subscription screen instead. Viewing, exporting, backing up and deleting
 * memories never pass through here. While the store has not answered yet,
 * nothing is blocked. Once a screen has let the family in it stays open: a
 * trial that ends or a clock that strikes midnight never breaks off a
 * conversation at the table.
 */
export function useMomentsGate(): React.ReactElement | null {
  const { access, accessLoading, data } = useApp();
  const allowed = canAddMoments(access) || inFirstConversation(data, todayISO());
  const [letIn, setLetIn] = useState(false);
  if (allowed && !accessLoading && !letIn) setLetIn(true);
  if (accessLoading || allowed || letIn) return null;
  return <Redirect href="/subscribe" />;
}
