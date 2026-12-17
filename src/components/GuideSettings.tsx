import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppText, Divider, ListRow } from '@/components/ui';
import type { GuideStep } from '@/domain/types';
import { speechAvailable } from '@/services/speech';
import { useApp } from '@/state/AppProvider';
import { useGuide } from '@/state/guide';
import { colors, spacing } from '@/theme/tokens';

/** Settings → Explanation: everything again, or one part. */
export function GuideSettings() {
  const { t, dateLocale } = useApp();
  const guide = useGuide();
  const [canSpeak, setCanSpeak] = useState(false);
  useEffect(() => {
    let alive = true;
    void speechAvailable(dateLocale).then((ok) => alive && setCanSpeak(ok));
    return () => {
      alive = false;
    };
  }, [dateLocale]);

  const show = (step: GuideStep, where: '/today' | '/memories' | '/answer') => {
    guide.replay(step);
    router.navigate(where);
  };
  const parts: { label: string; onPress: () => void }[] = [
    { label: t('guide.partWhy'), onPress: () => router.push('/onboarding/welcome?replay=1') },
    { label: t('guide.partToday'), onPress: () => show('today', '/today') },
    ...(canSpeak ? [{ label: t('guide.partSpeak'), onPress: () => show('speak', '/answer') }] : []),
    { label: t('guide.partHighlights'), onPress: () => show('highlights', '/today') },
    { label: t('guide.partMemories'), onPress: () => show('memories', '/memories') },
    { label: t('guide.partLookBack'), onPress: () => router.push('/onboarding/later?replay=1') },
  ];

  return (
    <View style={{ gap: spacing.xs }}>
      <ListRow
        icon="refresh"
        title={t('guide.replayAll')}
        onPress={() => {
          guide.restart();
          router.push('/onboarding/welcome?replay=1');
        }}
      />
      <Divider />
      {parts.map((p) => (
        <ListRow key={p.label} title={p.label} value={t('guide.view')} onPress={p.onPress} />
      ))}
      {guide.state?.off ? (
        <AppText variant="caption" color={colors.inkMuted}>
          {t('guide.offNote')}
        </AppText>
      ) : null}
    </View>
  );
}
