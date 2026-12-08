import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { AvatarPicker } from '@/components/AvatarPicker';
import { AppText, Button, Card, Chip, ChipGroup, IconButton, Screen, Stepper, TextField } from '@/components/ui';
import { Avatar, AVATAR_KINDS } from '@/components/avatars/Avatar';
import type { AvatarKind, MemberRole } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { ageOn, birthDateFromAge } from '@/utils/date';
import { createId } from '@/utils/random';

/** Add or edit a family member (modal). Used by onboarding and settings. */
export default function MemberEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, t, actions } = useApp();
  const members = data.family?.members ?? [];
  const existing = members.find((m) => m.id === id);
  const taken = members.filter((m) => m.id !== id).map((m) => m.avatar);
  const firstFree = AVATAR_KINDS.find((k) => !taken.includes(k)) ?? 'star';

  const [firstName, setFirstName] = useState(existing?.firstName ?? '');
  const [age, setAge] = useState(existing ? ageOn(existing.birthDate) : 8);
  const [avatar, setAvatar] = useState<AvatarKind>(existing?.avatar ?? firstFree);
  const [role, setRole] = useState<MemberRole>(existing?.role ?? 'child');

  const canSave = firstName.trim().length > 0;
  const isLastParent = existing?.role === 'parent' && members.filter((m) => m.role === 'parent').length === 1;

  const save = () => {
    actions.upsertMember({
      id: existing?.id ?? createId(),
      firstName: firstName.trim(),
      birthDate: existing && ageOn(existing.birthDate) === age ? existing.birthDate : birthDateFromAge(age),
      avatar,
      role,
    });
    router.back();
  };

  return (
    <Screen
      padTop={false}
      contentStyle={{ paddingTop: spacing.xl }}
      footer={
        <>
          <Button label={t('common.save')} icon="check" disabled={!canSave} onPress={save} />
          {existing && !isLastParent ? (
            <Button
              label={t('member.remove')}
              variant="ghost"
              onPress={() => {
                actions.removeMember(existing.id);
                router.back();
              }}
            />
          ) : null}
        </>
      }
    >
      <View style={styles.header}>
        <AppText variant="heading">{existing ? t('member.editTitle') : t('member.newTitle')}</AppText>
        <IconButton icon="close" label={t('common.cancel')} onPress={() => router.back()} />
      </View>

      <View style={styles.preview}>
        <Avatar kind={avatar} size={96} ring />
        <AppText variant="heading">{firstName.trim() || ' '}</AppText>
      </View>

      <Card style={{ gap: spacing.lg }}>
        <TextField
          label={t('member.firstName')}
          placeholder={t('member.firstNamePlaceholder')}
          value={firstName}
          onChangeText={setFirstName}
          autoCapitalize="words"
          autoFocus={!existing}
          maxLength={40}
        />
        <View style={{ gap: spacing.xs }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('member.age')}
          </AppText>
          <Stepper
            value={age}
            onChange={setAge}
            min={1}
            max={99}
            label={t('member.age')}
            format={(v) => t('common.yearsShort', { age: v })}
          />
        </View>
        <View style={{ gap: spacing.xs }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('member.role')}
          </AppText>
          <ChipGroup>
            <Chip label={t('member.child')} selected={role === 'child'} onPress={() => setRole('child')} />
            <Chip label={t('member.parent')} selected={role === 'parent'} onPress={() => setRole('parent')} />
          </ChipGroup>
        </View>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('member.avatar')}
          </AppText>
          <AvatarPicker value={avatar} onChange={setAvatar} taken={taken} />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preview: { alignItems: 'center', gap: spacing.sm, marginVertical: spacing.xs },
});
