import { StyleSheet, View } from 'react-native';
import { SparkleCluster } from '@/components/icons/Doodles';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { AppText, Button, Card } from '@/components/ui';
import { useT } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';

/** The invitation on Today. Appears a few times a year at most; "Later" puts it away. */
export function FlashbackCard({ onOpen, onLater }: { onOpen: () => void; onLater: () => void }) {
  const t = useT();
  return (
    <Card tone="accent" style={styles.card}>
      <SparkleCluster scale={0.9} style={styles.sparkles} />
      <View style={styles.top}>
        <SameDayIcon name="gift" size={40} variant="duo" />
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="overline" color={colors.inkSoft} style={{ paddingRight: 48 }}>
            {t('flashback.label')}
          </AppText>
          <AppText variant="heading">{t('flashback.cardTitle')}</AppText>
        </View>
      </View>
      <AppText color={colors.inkSoft}>{t('flashback.cardBody')}</AppText>
      <View style={styles.actions}>
        <Button small variant="ghost" label={t('flashback.later')} onPress={onLater} />
        <Button small icon="arrowRight" label={t('flashback.open')} onPress={onOpen} />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, overflow: 'hidden' },
  sparkles: { position: 'absolute', right: 10, top: 10 },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  actions: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: spacing.xs },
});
