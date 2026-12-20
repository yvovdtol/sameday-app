import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { HeartTrail, Squiggle } from '@/components/icons/Doodles';
import { LogoMark } from '@/components/Logo';
import { SameDayIcon, type IconName } from '@/components/icons/SameDayIcon';
import { CATEGORY_ICONS } from '@/components/icons/semantic';
import { AppText, Card, Chip, IconButton, Screen } from '@/components/ui';
import { questionText } from '@/domain/questionEngine';
import { reviewYears, yearReview, type MemoryQuote } from '@/domain/yearReview';
import { milestoneLabel } from '@/domain/stats';
import type { FamilyMember } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { useCountUp } from '@/theme/motion';
import { formatDate, todayISO } from '@/utils/date';
import { goBack } from '@/utils/navigation';

/** 11. "Jullie jaar in woorden": a calm look back on one year, also when it has only just begun. */
export default function YearScreen() {
  const { data, t, locale, dateLocale } = useApp();
  const today = todayISO();
  const members = data.family?.members ?? [];
  const years = useMemo(() => reviewYears(data, today), [data, today]);
  const [year, setYear] = useState(years[0]);
  const review = useMemo(() => yearReview(data, year, today), [data, year, today]);
  const memberOf = (id: string) => members.find((m) => m.id === id);
  const empty = review.stats.moments === 0;

  const tiles: { value: number; label: string; icon: IconName; bg: string }[] = [
    { value: review.stats.moments, label: t('family.statMoments', { count: review.stats.moments }), icon: 'sameTable', bg: colors.ochreSoft },
    { value: review.stats.answers, label: t('family.statAnswers', { count: review.stats.answers }), icon: 'chat', bg: colors.skySoft },
    { value: review.stats.highlights, label: t('family.statHighlights', { count: review.stats.highlights }), icon: 'candleTable', bg: colors.sageSoft },
    { value: review.stats.favorites, label: t('family.statFavorites', { count: review.stats.favorites }), icon: 'heart', bg: colors.roseSoft },
  ];

  return (
    <Screen>
      <View style={styles.topBar}>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={() => goBack()} />
      </View>

      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <AppText variant="overline" color={colors.terracotta}>
          {review.partial && review.stats.since
            ? t('year.since', { date: formatDate(review.stats.since, dateLocale) })
            : year}
        </AppText>
        <AppText variant="title">{t('family.yearReview')}</AppText>
        <AppText variant="quote" color={colors.inkSoft}>
          {review.partial ? t('year.partialIntro') : t('year.intro')}
        </AppText>
        <Squiggle width={96} />
      </FadeIn>

      {years.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.xs }}>
          {years.map((y) => (
            <Chip key={y} label={y} selected={y === year} onPress={() => setYear(y)} />
          ))}
        </ScrollView>
      ) : null}

      {empty ? (
        <FadeIn index={1} style={styles.empty}>
          <LogoMark size={72} />
          <AppText color={colors.inkMuted} align="center">
            {t('year.empty')}
          </AppText>
        </FadeIn>
      ) : (
        <>
          <FadeIn index={1} style={styles.tiles}>
            {tiles.map((tile) => (
              <View key={tile.icon} style={[styles.tile, { backgroundColor: tile.bg }]}>
                <SameDayIcon name={tile.icon} size={26} variant="duo" />
                <CountUp value={tile.value} style={styles.number} />
                <AppText variant="caption" color={colors.inkSoft}>
                  {tile.label}
                </AppText>
              </View>
            ))}
          </FadeIn>

          {review.favorites.length > 0 ? (
            <Section index={2} title={t('year.favorites')} icon="heart">
              {review.favorites.map((q) => (
                <QuoteCard key={`${q.kind}-${q.date}-${q.memberId}`} quote={q} member={memberOf(q.memberId)} />
              ))}
            </Section>
          ) : null}

          {review.changes.length > 0 ? (
            <Section index={3} title={t('year.changed')} icon="yearLoop">
              {review.changes.map((c) => {
                const m = memberOf(c.memberId);
                return (
                  <Card key={`${c.questionId}-${c.memberId}-${c.now.date}`} style={{ gap: spacing.sm }}>
                    <AppText variant="bodyStrong">{questionText(c.questionId, locale)}</AppText>
                    {m ? (
                      <View style={styles.memberRow}>
                        <Avatar member={m} size={24} />
                        <AppText variant="label">{m.firstName}</AppText>
                      </View>
                    ) : null}
                    <View style={styles.thenNow}>
                      <View style={[styles.cell, { backgroundColor: colors.surfaceMuted }]}>
                        <AppText variant="caption" color={colors.inkMuted}>
                          {c.then.age !== undefined ? `${t('common.yearsShort', { age: c.then.age })} · ` : ''}{formatDate(c.then.date, dateLocale, { month: 'short', year: 'numeric' })}
                        </AppText>
                        <AppText variant="quote" color={colors.inkSoft}>“{c.then.text}”</AppText>
                      </View>
                      <View style={[styles.cell, { backgroundColor: colors.terracottaSoft }]}>
                        <AppText variant="caption" color={colors.inkMuted}>
                          {c.now.age !== undefined ? `${t('common.yearsShort', { age: c.now.age })} · ` : ''}{formatDate(c.now.date, dateLocale, { month: 'short', year: 'numeric' })}
                        </AppText>
                        <AppText variant="quote">“{c.now.text}”</AppText>
                      </View>
                    </View>
                  </Card>
                );
              })}
            </Section>
          ) : null}

          {review.milestones.length > 0 ? (
            <Section index={4} title={t('family.milestones')} icon="star">
              <Card style={{ gap: spacing.sm }}>
                {review.milestones.map((m) => (
                  <View key={m.id} style={styles.milestone}>
                    <SameDayIcon name="flag" size={18} variant="duo" />
                    <AppText variant="body" style={{ flex: 1 }}>
                      {milestoneLabel(t.dynamic, m.id)}
                    </AppText>
                    <AppText variant="caption" color={colors.inkMuted}>
                      {formatDate(m.date!, dateLocale, { day: 'numeric', month: 'short' })}
                    </AppText>
                  </View>
                ))}
              </Card>
            </Section>
          ) : null}

          {review.members.length > 0 ? (
            <Section index={5} title={t('year.perMember')} icon="family">
              {review.members.map((my) => {
                const m = memberOf(my.memberId);
                if (!m) return null;
                return (
                  <Card key={my.memberId} style={{ gap: spacing.sm }}>
                    <View style={styles.memberRow}>
                      <Avatar member={m} size={36} />
                      <View style={{ flex: 1 }}>
                        <AppText variant="bodyStrong">{m.firstName}</AppText>
                        <AppText variant="caption" color={colors.inkMuted}>
                          {[
                            t('year.memberAnswers', { count: my.answers }),
                            my.highlights ? t('year.memberHighlights', { count: my.highlights }) : null,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </AppText>
                      </View>
                      {my.topCategory ? <SameDayIcon name={CATEGORY_ICONS[my.topCategory]} size={24} variant="duo" /> : null}
                    </View>
                    {my.topCategory ? (
                      <AppText variant="caption" color={colors.inkSoft}>
                        {t('year.topCategory', { category: t(`categories.${my.topCategory}`) })}
                      </AppText>
                    ) : null}
                    {my.quote ? (
                      <AppText variant="quote" color={colors.inkSoft}>
                        “{my.quote.text}”
                      </AppText>
                    ) : null}
                  </Card>
                );
              })}
            </Section>
          ) : null}

          <FadeIn index={6} style={styles.closing}>
            <HeartTrail scale={0.6} />
            <AppText variant="quote" color={colors.terracotta} align="center">
              {t('family.story')}
            </AppText>
          </FadeIn>
        </>
      )}
    </Screen>
  );
}

function Section({ index, title, icon, children }: { index: number; title: string; icon: IconName; children: React.ReactNode }) {
  return (
    <FadeIn index={index} style={{ gap: spacing.sm }}>
      <View style={styles.sectionTitle}>
        <SameDayIcon name={icon} size={18} variant="duo" />
        <AppText variant="overline" color={colors.inkMuted}>
          {title}
        </AppText>
      </View>
      {children}
    </FadeIn>
  );
}

function QuoteCard({ quote, member }: { quote: MemoryQuote; member?: FamilyMember }) {
  const { t, locale, dateLocale } = useApp();
  return (
    <Card style={{ gap: spacing.xs }}>
      <AppText variant="caption" color={colors.inkMuted}>
        {formatDate(quote.date, dateLocale, { day: 'numeric', month: 'long' })} ·{' '}
        {quote.kind === 'highlight' ? t('memories.highlights') : questionText(quote.questionId!, locale)}
      </AppText>
      <AppText variant="quote">“{quote.text}”</AppText>
      {member ? (
        <View style={styles.memberRow}>
          <Avatar member={member} size={22} />
          <AppText variant="label" color={colors.inkSoft}>
            {member.firstName}
            {quote.age !== undefined ? ` · ${t('common.yearsShort', { age: quote.age })}` : ''}
          </AppText>
        </View>
      ) : null}
    </Card>
  );
}

/** The number counts up calmly when the year opens. */
function CountUp({ value, style }: { value: number; style: object }) {
  const n = useCountUp(value, 800, 150);
  return <AppText style={style}>{n}</AppText>;
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center' },
  empty: { alignItems: 'center', gap: spacing.md, marginTop: spacing.xl },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  tile: { width: '48%', flexGrow: 1, borderRadius: radii.lg, padding: spacing.lg, gap: 4 },
  number: { fontFamily: fonts.displayBold, fontSize: 34, lineHeight: 40, color: colors.ink },
  sectionTitle: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: spacing.sm },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  thenNow: { flexDirection: 'row', gap: spacing.sm },
  cell: { flex: 1, borderRadius: radii.md, padding: spacing.md, gap: 4 },
  milestone: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  closing: { alignItems: 'center', gap: spacing.sm, marginTop: spacing.lg },
});
