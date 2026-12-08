import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  EveningCloud,
  HeartTrail,
  LeafSprig,
  SparkleCluster,
  Squiggle,
  StarScatter,
  SunCorner,
  Swirl,
  TableScene,
  DOODLES,
} from '@/components/icons/Doodles';
import { ICON_GROUPS, ICON_NAMES, SameDayIcon, type IconName } from '@/components/icons/SameDayIcon';
import { AppText, Card, Chip, ChipGroup, IconButton, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';

/** Gallery of the SameDay pictogram set and doodles, for design review. */
export default function IconGallery() {
  const { t } = useApp();
  const [variant, setVariant] = useState<'duo' | 'line'>('duo');

  return (
    <Screen>
      <View style={styles.topBar}>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => router.back()} />
        <AppText variant="label" color={colors.inkMuted}>
          {t('settings.brand')}
        </AppText>
        <View style={{ width: 44 }} />
      </View>

      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('icons.title')}</AppText>
        <Squiggle width={96} />
        <AppText color={colors.inkSoft}>
          {t('icons.subtitle', { count: ICON_NAMES.length, doodles: Object.keys(DOODLES).length })}
        </AppText>
      </View>

      <ChipGroup>
        <Chip label={t('icons.duo')} selected={variant === 'duo'} onPress={() => setVariant('duo')} />
        <Chip label={t('icons.line')} selected={variant === 'line'} onPress={() => setVariant('line')} />
      </ChipGroup>

      {(Object.keys(ICON_GROUPS) as (keyof typeof ICON_GROUPS)[]).map((group) => (
        <View key={group} style={{ gap: spacing.sm }}>
          <AppText variant="overline" color={colors.inkMuted}>
            {t(`icons.groups.${group}`)} · {Object.keys(ICON_GROUPS[group]).length}
          </AppText>
          <Card style={styles.grid}>
            {(Object.keys(ICON_GROUPS[group]) as IconName[]).map((name) => (
              <View key={name} style={styles.cell}>
                <SameDayIcon name={name} size={32} variant={variant} />
                <AppText variant="caption" color={colors.inkMuted} numberOfLines={1} style={styles.name}>
                  {name}
                </AppText>
              </View>
            ))}
          </Card>
        </View>
      ))}

      <View style={{ gap: spacing.sm }}>
        <AppText variant="overline" color={colors.inkMuted}>
          {t('icons.doodles')} · {Object.keys(DOODLES).length}
        </AppText>
        <Card style={{ gap: spacing.lg, alignItems: 'center' }}>
          <TableScene />
          <View style={styles.doodleRow}>
            <SparkleCluster />
            <LeafSprig />
            <SunCorner />
          </View>
          <View style={styles.doodleRow}>
            <HeartTrail />
            <EveningCloud />
          </View>
          <View style={styles.doodleRow}>
            <StarScatter />
            <Swirl />
          </View>
          <Squiggle width={220} />
        </Card>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', padding: spacing.md, rowGap: spacing.md },
  cell: { width: '25%', alignItems: 'center', gap: 4 },
  name: { fontSize: 10.5, maxWidth: '92%' },
  doodleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', alignSelf: 'stretch' },
});
