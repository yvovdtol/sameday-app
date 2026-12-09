import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { AppText, Button, Card, Icon, IconButton, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { useExport } from '@/state/useExport';
import { colors, radii, spacing } from '@/theme/tokens';
import { goBack } from '@/utils/navigation';

/**
 * A separate confirmation screen for erasing everything: it says exactly what
 * goes, offers an export first and only enables the button after an explicit
 * "I understand".
 */
export default function DeleteDataScreen() {
  const { t, actions } = useApp();
  const { exportAs, failed } = useExport();
  const [understood, setUnderstood] = useState(false);

  return (
    <Screen
      padTop={false}
      contentStyle={{ paddingTop: spacing.xl }}
      footer={
        <>
          <Button
            label={t('deleteData.confirm')}
            icon="trash"
            iconPosition="left"
            disabled={!understood}
            onPress={() => {
              actions.resetAll();
              if (router.canDismiss()) router.dismissAll();
              router.replace('/');
            }}
          />
          <Button variant="ghost" label={t('common.cancel')} onPress={() => goBack()} />
        </>
      }
    >
      <View style={styles.header}>
        <AppText variant="heading" style={{ flex: 1 }}>
          {t('deleteData.title')}
        </AppText>
        <IconButton icon="close" label={t('common.close')} onPress={() => goBack()} />
      </View>
      <FadeIn index={0} style={{ gap: spacing.md }}>
        <AppText color={colors.inkSoft}>{t('deleteData.body')}</AppText>
        <AppText variant="caption" color={colors.inkMuted}>
          {t('deleteData.noCloud')}
        </AppText>
      </FadeIn>
      <FadeIn index={1}>
        <Button variant="secondary" icon="download" iconPosition="left" label={t('deleteData.exportFirst')} onPress={() => exportAs('json')} />
        {failed ? (
          <AppText variant="caption" color={colors.terracotta} style={{ marginTop: spacing.xs }}>
            {t('settings.exportFailed')}
          </AppText>
        ) : null}
      </FadeIn>
      <FadeIn index={2}>
        <Card>
          <Pressable
            onPress={() => setUnderstood((u) => !u)}
            style={styles.check}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: understood }}
          >
            <View style={[styles.box, understood && styles.boxOn]}>
              {understood ? <Icon name="check" size={16} color={colors.surface} strokeWidth={2.6} /> : null}
            </View>
            <AppText style={{ flex: 1 }}>{t('deleteData.understand')}</AppText>
          </Pressable>
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  check: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  box: {
    width: 26,
    height: 26,
    borderRadius: radii.sm,
    borderWidth: 2,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: colors.terracotta, borderColor: colors.terracotta },
});
