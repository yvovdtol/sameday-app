import { router } from 'expo-router';
import { View } from 'react-native';
import Animated, { LinearTransition } from 'react-native-reanimated';
import { FadeIn } from '@/components/FadeIn';
import { LogoMark } from '@/components/Logo';
import { fadeIn, motion } from '@/theme/motion';
import { MemberRow } from '@/components/MemberRow';
import { StepHeader } from '@/components/StepHeader';
import { Tip } from '@/components/Tip';
import { useGuide } from '@/state/guide';
import { AppText, Button, Card, Divider, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';

/** 3. Add family members (first name, age, avatar). */
export default function MembersStep() {
  const { data, t } = useApp();
  const guide = useGuide();
  const members = data.family?.members ?? [];
  const me = members.find((m) => m.role === 'parent');

  return (
    <Screen
      footer={
        <Button
          label={t('common.continue')}
          icon="arrowRight"
          disabled={members.length === 0}
          onPress={() => router.push('/onboarding/reminder')}
        />
      }
    >
      <StepHeader step={1} total={guide.on ? 4 : 3} />
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('onboarding.membersTitle')}</AppText>
        {guide.on ? null : <AppText color={colors.inkSoft}>{t('onboarding.membersBody')}</AppText>}
      </FadeIn>
      {guide.on ? (
        <FadeIn index={1}>
          <Tip>{me ? t('guide.membersTip', { name: me.firstName }) : t('onboarding.membersBody')}</Tip>
        </FadeIn>
      ) : null}

      <FadeIn index={1}>
        <Card style={{ paddingVertical: spacing.sm }}>
          {members.length === 0 ? (
            <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md }}>
              <LogoMark size={64} />
              <AppText color={colors.inkMuted}>{t('onboarding.membersEmpty')}</AppText>
            </View>
          ) : (
            members.map((m, i) => (
              <Animated.View key={m.id} layout={LinearTransition.duration(motion.enter).easing(motion.easing)} entering={fadeIn()}>
                {i > 0 ? <Divider inset={64} /> : null}
                <MemberRow member={m} onPress={() => router.push({ pathname: '/member', params: { id: m.id } })} />
              </Animated.View>
            ))
          )}
        </Card>
      </FadeIn>

      <FadeIn index={2}>
        <View>
          <Button label={t('onboarding.addMember')} variant="secondary" icon="plus" iconPosition="left" onPress={() => router.push('/member')} />
        </View>
      </FadeIn>
    </Screen>
  );
}
