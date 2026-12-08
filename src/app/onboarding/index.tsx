import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { AvatarPicker } from '@/components/AvatarPicker';
import { FadeIn } from '@/components/FadeIn';
import { StepHeader } from '@/components/StepHeader';
import { AppText, Button, Card, Screen, Stepper, TextField } from '@/components/ui';
import type { AvatarId, AvatarTone } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { ageOn, birthDateFromAge } from '@/utils/date';
import { createId } from '@/utils/random';

/** 2. Onboarding – a parent creates the family and themselves. */
export default function FamilyStep() {
  const { data, t, actions } = useApp();
  const family = data.family;
  const me = family?.members.find((m) => m.role === 'parent');

  const [familyName, setFamilyName] = useState(family?.name ?? '');
  const [firstName, setFirstName] = useState(me?.firstName ?? '');
  const [age, setAge] = useState(me ? ageOn(me.birthDate) : 38);
  const [avatar, setAvatar] = useState<AvatarId>(me?.avatar ?? 'sunflower');
  const [tone, setTone] = useState<AvatarTone | undefined>(me?.avatarTone);

  const canContinue = familyName.trim().length > 0 && firstName.trim().length > 0;

  const onContinue = () => {
    if (!family) actions.startOnboarding();
    actions.setFamilyName(familyName.trim());
    actions.upsertMember({
      id: me?.id ?? createId(),
      firstName: firstName.trim(),
      birthDate: me && ageOn(me.birthDate) === age ? me.birthDate : birthDateFromAge(age),
      avatar,
      ...(tone ? { avatarTone: tone } : null),
      role: 'parent',
    });
    router.push('/onboarding/members');
  };

  return (
    <Screen
      footer={<Button label={t('common.continue')} icon="arrowRight" disabled={!canContinue} onPress={onContinue} />}
    >
      <StepHeader step={1} total={3} />

      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('onboarding.familyTitle')}</AppText>
        <AppText color={colors.inkSoft}>{t('onboarding.familyBody')}</AppText>
      </FadeIn>
      <FadeIn index={1}>
        <TextField
          label={t('onboarding.familyNameLabel')}
          placeholder={t('onboarding.familyNamePlaceholder')}
          value={familyName}
          onChangeText={setFamilyName}
          autoCapitalize="words"
          returnKeyType="next"
          maxLength={60}
        />
      </FadeIn>

      <FadeIn index={2} style={{ gap: spacing.xs, marginTop: spacing.md }}>
        <AppText variant="heading">{t('onboarding.youTitle')}</AppText>
        <AppText color={colors.inkSoft}>{t('onboarding.youBody')}</AppText>
      </FadeIn>
      <FadeIn index={3}>
        <Card style={{ gap: spacing.lg }}>
          <TextField
            label={t('member.firstName')}
            placeholder={t('member.firstNamePlaceholder')}
            value={firstName}
            onChangeText={setFirstName}
            autoCapitalize="words"
            autoComplete="given-name"
            maxLength={40}
          />
          <View style={{ gap: spacing.xs }}>
            <AppText variant="overline" color={colors.inkMuted}>
              {t('member.age')}
            </AppText>
            <Stepper value={age} onChange={setAge} min={16} max={99} label={t('member.age')} format={(v) => t('common.yearsShort', { age: v })} />
          </View>
          <View style={{ gap: spacing.sm }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              <Avatar member={{ avatar, avatarTone: tone, firstName }} size={56} ring />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="overline" color={colors.inkMuted}>
                  {t('member.avatar')}
                </AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {t('member.avatarBody', { name: firstName.trim() || t('member.firstName').toLowerCase() })}
                </AppText>
              </View>
            </View>
            <AvatarPicker
              firstName={firstName}
              avatar={avatar}
              tone={tone}
              onChange={(a, c) => {
                setAvatar(a);
                setTone(c);
              }}
            />
          </View>
        </Card>
      </FadeIn>
    </Screen>
  );
}
