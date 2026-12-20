import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Platform, StyleSheet, View } from 'react-native';
import { AvatarPicker } from '@/components/AvatarPicker';
import { AppText, Button, Card, Chip, ChipGroup, IconButton, Screen, Stepper, TextField } from '@/components/ui';
import { Avatar } from '@/components/avatars/Avatar';
import { suggestAvatar } from '@/components/avatars/library';
import { CHILD_MAX_AGE, childAge, memberGroup } from '@/domain/age';
import type { AgeGroup, AvatarId, AvatarTone, MemberRole } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { birthDateFromAge } from '@/utils/date';
import { createId } from '@/utils/random';
import { goBack } from '@/utils/navigation';

/** Add or edit a family member (modal). Used by onboarding and settings. */
export default function MemberEditor() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { data, t, actions } = useApp();
  const members = data.family?.members ?? [];
  const existing = members.find((m) => m.id === id);
  const taken = members.filter((m) => m.id !== id).map((m) => m.avatar);

  const [firstName, setFirstName] = useState(existing?.firstName ?? '');
  const [group, setGroup] = useState<AgeGroup>(existing ? memberGroup(existing) : 'child');
  const [age, setAge] = useState(existing ? (childAge(existing) ?? 8) : 8);
  const [avatar, setAvatar] = useState<AvatarId>(() => existing?.avatar ?? suggestAvatar(taken));
  const [tone, setTone] = useState<AvatarTone | undefined>(existing?.avatarTone);
  const [role, setRole] = useState<MemberRole>(existing?.role ?? 'child');

  const canSave = firstName.trim().length > 0;
  const isLastParent = existing?.role === 'parent' && members.filter((m) => m.role === 'parent').length === 1;

  const save = () => {
    actions.upsertMember({
      id: existing?.id ?? createId(),
      firstName: firstName.trim(),
      ageGroup: group,
      // Only children have an (estimated) reference date, so their age grows along.
      ...(group === 'child'
        ? { birthDate: existing?.birthDate && childAge(existing) === age ? existing.birthDate : birthDateFromAge(age) }
        : null),
      avatar,
      ...(tone ? { avatarTone: tone } : null),
      // Only an adult can be a parent; an adult can also be a grown-up child.
      role: group === 'adult' ? role : 'child',
    });
    goBack();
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
                const message = t('member.removeConfirm', { name: existing.firstName });
                const remove = () => {
                  actions.removeMember(existing.id);
                  goBack();
                };
                if (Platform.OS === 'web') {
                  if (globalThis.confirm?.(message) ?? true) remove();
                  return;
                }
                Alert.alert(t('member.remove'), message, [
                  { text: t('common.cancel'), style: 'cancel' },
                  { text: t('member.remove'), style: 'destructive', onPress: remove },
                ]);
              }}
            />
          ) : null}
        </>
      }
    >
      <View style={styles.header}>
        <AppText variant="heading">{existing ? t('member.editTitle') : t('member.newTitle')}</AppText>
        <IconButton icon="close" label={t('common.cancel')} onPress={() => goBack()} />
      </View>

      <View style={styles.preview}>
        <Avatar member={{ avatar, avatarTone: tone, firstName }} size={96} ring />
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
          <ChipGroup>
            <Chip label={t('member.groupChild')} selected={group === 'child'} onPress={() => setGroup('child')} />
            <Chip label={t('member.groupTeen')} selected={group === 'teen'} onPress={() => setGroup('teen')} />
            <Chip
              label={t('member.groupAdult')}
              selected={group === 'adult'}
              onPress={() => {
                // A new adult is most often a parent; an existing choice is kept.
                if (group !== 'adult' && !existing) setRole('parent');
                setGroup('adult');
              }}
            />
          </ChipGroup>
          {group === 'child' ? (
            <Stepper
              value={age}
              onChange={setAge}
              min={1}
              max={CHILD_MAX_AGE}
              label={t('member.age')}
              format={(v) => t('common.yearsShort', { age: v })}
            />
          ) : null}
          {/* Only for adults: a parent, or a grown-up child. */}
          {group === 'adult' ? (
            <View style={{ gap: spacing.xs, marginTop: spacing.sm }}>
              <AppText variant="overline" color={colors.inkMuted}>
                {t('member.role')}
              </AppText>
              <ChipGroup>
                <Chip label={t('member.parent')} selected={role === 'parent'} onPress={() => setRole('parent')} />
                <Chip label={t('member.adultChild')} selected={role === 'child'} onPress={() => setRole('child')} />
              </ChipGroup>
            </View>
          ) : null}
          <AppText variant="caption" color={colors.inkMuted}>
            {t('member.ageHint')}
          </AppText>
        </View>
        <View style={{ gap: spacing.sm }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t('member.avatar')}
          </AppText>
          <AppText variant="caption" color={colors.inkMuted}>
            {t('member.avatarBody', { name: firstName.trim() || t('member.firstName').toLowerCase() })}
          </AppText>
          <AvatarPicker
            firstName={firstName}
            avatar={avatar}
            tone={tone}
            taken={taken}
            onChange={(a, c) => {
              setAvatar(a);
              setTone(c);
            }}
          />
        </View>
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preview: { alignItems: 'center', gap: spacing.sm, marginVertical: spacing.xs },
});
