import { router } from 'expo-router';
import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import Animated from 'react-native-reanimated';
import { HeartTrail, SparkleCluster, Squiggle } from '@/components/icons/Doodles';
import { DrawOn } from '@/components/DrawOn';
import { LogoMark } from '@/components/Logo';
import { SameDayIcon, type IconName } from '@/components/icons/SameDayIcon';
import { AppText, Card, Icon, PressableScale, Screen } from '@/components/ui';
import { activeMembers } from '@/domain/family';
import { familyStats, isBigMilestone, milestoneLabel, milestones, type FamilyStats, type MilestoneId } from '@/domain/stats';
import { usePop } from '@/theme/motion';
import { useApp } from '@/state/AppProvider';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { daysBetween, formatDate, todayISO } from '@/utils/date';
import { ageLabel, childAge, memberGroup } from '@/domain/age';

interface Tile {
  key: keyof Omit<FamilyStats, 'since'>;
  label: 'family.statAnswers' | 'family.statHighlights' | 'family.statFavorites' | 'family.statReturning';
  icon: IconName;
  bg: string;
}

const TILES: Tile[] = [
  { key: 'answers', label: 'family.statAnswers', icon: 'chat', bg: colors.skySoft },
  { key: 'highlights', label: 'family.statHighlights', icon: 'candleTable', bg: colors.sageSoft },
  { key: 'favorites', label: 'family.statFavorites', icon: 'heart', bg: colors.roseSoft },
  { key: 'returning', label: 'family.statReturning', icon: 'yearLoop', bg: colors.plumSoft },
];

/** "My family": a warm overview of everything the family has built together. */
export default function FamilyScreen() {
  const { data, t, dateLocale } = useApp();
  const family = data.family!;
  const members = activeMembers(family);
  const stats = useMemo(() => familyStats(data), [data]);
  const stones = useMemo(() => milestones(data), [data]);
  const reached = stones.filter((m) => m.date).sort((a, b) => (a.date! < b.date! ? 1 : -1));
  const next = stones.find((m) => !m.date);
  const today = todayISO();
  const fresh = reached.find((m) => daysBetween(m.date!, today) <= 7);

  return (
    <Screen>
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="overline" color={colors.terracotta}>
          {t('family.title')}
        </AppText>
        <AppText variant="title">{family.name}</AppText>
        <AppText variant="quote" color={colors.inkSoft}>
          {t('family.tagline')}
        </AppText>
      </FadeIn>

      {/* Everyone at the table */}
      <FadeIn index={1}>
        <Card style={{ gap: spacing.md }}>
          <View style={styles.members}>
            {members.map((m) => (
              <PressableScale
                key={m.id}
                onPress={() => router.push({ pathname: '/member', params: { id: m.id } })}
                style={styles.member}
                accessibilityLabel={m.firstName}
              >
                <Avatar member={m} size={52} />
                <AppText variant="label" numberOfLines={1}>
                  {m.firstName}
                </AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {ageLabel(t, childAge(m), memberGroup(m) === 'teen' ? 'teen' : undefined) || ' '}
                </AppText>
              </PressableScale>
            ))}
          </View>
          {stats.since ? (
            <View style={styles.since}>
              <SameDayIcon name="sameTable" size={22} variant="duo" />
              <AppText variant="label" color={colors.inkSoft} style={{ flex: 1 }}>
                {t('family.since', { date: formatDate(stats.since, dateLocale) })}
              </AppText>
            </View>
          ) : null}
        </Card>
      </FadeIn>

      {/* A quietly celebrated new milestone (a little extra sparkle for the big ones) */}
      {fresh ? (
        <FadeIn index={2}>
          <FreshMilestone id={fresh.id} label={milestoneLabel(t.dynamic, fresh.id)} overline={t('family.newMilestone')} />
        </FadeIn>
      ) : null}

      {/* Statistics: big numbers, soft colours */}
      <FadeIn index={3} style={{ gap: spacing.sm }}>
        <View style={[styles.hero]}>
          <View style={{ flex: 1, gap: 2 }}>
            <AppText style={styles.bigNumber}>{stats.moments}</AppText>
            <AppText variant="label" color={colors.inkSoft}>
              {t('family.statMoments', { count: stats.moments })}
            </AppText>
          </View>
          <SameDayIcon name="calendar" size={44} variant="duo" />
        </View>
        <AppText variant="caption" color={colors.inkSoft} style={{ paddingHorizontal: spacing.xs }}>
          {t('family.momentsLine', { count: stats.moments })}
        </AppText>
        <View style={styles.grid}>
          {TILES.map((tile) => (
            <View key={tile.key} style={[styles.tile, { backgroundColor: tile.bg }]}>
              <SameDayIcon name={tile.icon} size={26} variant="duo" />
              <AppText style={styles.number}>{stats[tile.key]}</AppText>
              <AppText variant="caption" color={colors.inkSoft}>
                {t(tile.label, { count: stats[tile.key] })}
              </AppText>
            </View>
          ))}
        </View>
      </FadeIn>

      {/* Milestones */}
      <FadeIn index={4} style={{ gap: spacing.sm }}>
        <AppText variant="overline" color={colors.inkMuted}>
          {t('family.milestones')}
        </AppText>
        <Card style={{ gap: spacing.md }}>
          {reached.length === 0 ? (
            <AppText variant="body" color={colors.inkSoft}>
              {t('family.milestonesEmpty')}
            </AppText>
          ) : (
            reached.map((m) => (
              <View key={m.id} style={styles.milestone}>
                <View style={styles.check}>
                  <Icon name="check" size={14} color={colors.onAccent} strokeWidth={2.4} />
                </View>
                <AppText variant="body" style={{ flex: 1 }}>
                  {milestoneLabel(t.dynamic, m.id)}
                </AppText>
                <AppText variant="caption" color={colors.inkMuted}>
                  {formatDate(m.date!, dateLocale, { day: 'numeric', month: 'short', year: 'numeric' })}
                </AppText>
              </View>
            ))
          )}
          {next ? (
            <AppText variant="caption" color={colors.inkMuted}>
              {t('family.nextMilestone', { name: milestoneLabel(t.dynamic, next.id) })}
            </AppText>
          ) : null}
        </Card>
      </FadeIn>

      {/* Year in words */}
      <FadeIn index={5}>
        <Card tone="ink" onPress={() => router.push('/year')} accessibilityLabel={t('family.yearReview')} style={styles.year}>
          <View style={{ flex: 1, gap: 4 }}>
            <AppText variant="heading" color={colors.onAccent}>
              {t('family.yearReview')}
            </AppText>
            <AppText variant="caption" color={colors.inkFaint}>
              {t('family.yearReviewBody')}
            </AppText>
          </View>
          <SameDayIcon name="journal" size={34} variant="duo" color={colors.onAccent} />
        </Card>
      </FadeIn>

      <FadeIn index={6} style={styles.footer}>
        <LogoMark size={56} />
        <AppText variant="body" color={colors.inkSoft} align="center">
          {t('family.story')}
        </AppText>
        <Squiggle width={90} />
        <AppText variant="caption" color={colors.inkMuted} align="center">
          {t('common.slogan')}
        </AppText>
      </FadeIn>
    </Screen>
  );
}

function FreshMilestone({ id, label, overline }: { id: MilestoneId; label: string; overline: string }) {
  const big = isBigMilestone(id);
  const pop = usePop(big ? 450 : 0);
  return (
    <View style={styles.newMilestone} accessibilityRole="text">
      <Animated.View style={big ? pop : undefined}>
        <SameDayIcon name="flag" size={26} variant="duo" />
      </Animated.View>
      <View style={{ flex: 1 }}>
        <AppText variant="overline" color={colors.ochre}>
          {overline}
        </AppText>
        <AppText variant="bodyStrong">{label}</AppText>
      </View>
      {big ? (
        <DrawOn width={Math.ceil(56 * 0.7)} delay={700} duration={700}>
          <SparkleCluster scale={0.7} />
        </DrawOn>
      ) : null}
      <DrawOn width={Math.ceil(120 * 0.45)}>
        <HeartTrail scale={0.45} />
      </DrawOn>
    </View>
  );
}

const styles = StyleSheet.create({
  members: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md, justifyContent: 'flex-start' },
  member: { alignItems: 'center', gap: 4, width: 64 },
  since: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  newMilestone: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.ochreSoft,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.terracottaSoft,
    borderRadius: radii.lg,
    padding: spacing.lg,
  },
  bigNumber: { fontFamily: fonts.displayBold, fontSize: 52, lineHeight: 58, color: colors.ink },
  number: { fontFamily: fonts.displayBold, fontSize: 34, lineHeight: 40, color: colors.ink, marginTop: spacing.xs },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { flexBasis: '47%', flexGrow: 1, borderRadius: radii.lg, padding: spacing.md, gap: 2 },
  milestone: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  check: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  year: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  footer: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.md },
});
