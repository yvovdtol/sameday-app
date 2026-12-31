import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Avatar } from '@/components/avatars/Avatar';
import { DrawOn } from '@/components/DrawOn';
import { FadeIn } from '@/components/FadeIn';
import { MemoryStack } from '@/components/flashback/MemoryStack';
import { HeartTrail, Squiggle } from '@/components/icons/Doodles';
import { SameDayIcon } from '@/components/icons/SameDayIcon';
import { AvatarStack } from '@/components/MemberRow';
import { AppText, Button, Card, IconButton, PressableScale, Screen, useScreenScroll } from '@/components/ui';
import { ageLabel } from '@/domain/age';
import { activeMembers } from '@/domain/family';
import {
  FLASHBACK,
  flashbackFinished,
  flashbackFor,
  flashbackLater,
  flashbackOpened,
  withoutUsed,
  withUsed,
  type FlashbackRound,
} from '@/domain/flashback';
import { questionText } from '@/domain/questionEngine';
import { familyStats } from '@/domain/stats';
import type { FamilyMember, FlashbackState } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { useToday } from '@/state/useToday';
import { colors, radii, spacing } from '@/theme/tokens';
import { formatDate } from '@/utils/date';
import { goBack } from '@/utils/navigation';

/**
 * Family Flashback: a small present made of the family's own older answers.
 * No score and no winner; a guess is only a reason to talk. Every memory can
 * be left out, before (by a parent) or at the table.
 */
export default function FlashbackScreen() {
  const { data, t, actions } = useApp();
  const today = useToday();
  // Picked once: the memories never change while the family is looking at them.
  const [rounds] = useState<FlashbackRound[]>(() => flashbackFor(data, today.today, today.questionId) ?? []);
  const [stage, setStage] = useState<'intro' | 'peek' | 'play' | 'end'>('intro');
  const [leftOut, setLeftOut] = useState<string[]>([]);
  const [at, setAt] = useState(0);
  const finished = useRef(false);
  const members = activeMembers(data.family);
  const shown = rounds.filter((r) => !leftOut.includes(r.entryId)).slice(0, FLASHBACK.rounds);

  const save = (next: FlashbackState) => actions.updateSettings({ flashback: next });
  /** A memory on screen counts as used, so it never comes twice; the last one completes this Flashback. */
  const show = (index: number, list: FlashbackRound[], state = data.settings.flashback) => {
    let next = flashbackOpened(state, rounds);
    if (list[index]) next = withUsed(next, [list[index].entryId]);
    if (index >= list.length - 1 && !finished.current) {
      finished.current = true;
      next = flashbackFinished(next, today.today);
    } else if (finished.current) {
      const { ready: _ready, ...rest } = next;
      next = rest;
    }
    save(next);
    setAt(index);
    setStage(list[index] ? 'play' : 'end');
  };
  const leaveOut = (round: FlashbackRound) => {
    const list = rounds.filter((r) => r.entryId !== round.entryId && !leftOut.includes(r.entryId)).slice(0, FLASHBACK.rounds);
    setLeftOut([...leftOut, round.entryId]);
    show(at, list);
  };
  const togglePeek = (round: FlashbackRound) => {
    const out = leftOut.includes(round.entryId);
    const state = flashbackOpened(data.settings.flashback, rounds);
    setLeftOut(out ? leftOut.filter((id) => id !== round.entryId) : [...leftOut, round.entryId]);
    save(out ? withoutUsed(state, round.entryId) : withUsed(state, [round.entryId]));
  };

  const close = (
    <View style={styles.topBar}>
      <IconButton icon="close" label={t('common.close')} onPress={() => goBack()} />
      {stage === 'play' ? (
        <View style={styles.dots} accessible accessibilityLabel={t('flashback.progress', { n: at + 1, total: shown.length })}>
          {shown.map((r, i) => (
            <View key={r.entryId} style={[styles.dot, i <= at && styles.dotOn]} />
          ))}
        </View>
      ) : null}
      <View style={{ width: 44 }} />
    </View>
  );

  if (!rounds.length) {
    return (
      <Screen>
        {close}
        <AppText color={colors.inkMuted} align="center">
          {t('flashback.empty')}
        </AppText>
      </Screen>
    );
  }

  if (stage === 'intro') {
    return (
      <Screen
        footer={
          <View style={{ gap: spacing.xs }}>
            <Button label={t('flashback.open')} icon="arrowRight" onPress={() => show(0, shown)} />
            <Button
              variant="ghost"
              label={t('flashback.later')}
              onPress={() => {
                save(flashbackLater(data.settings.flashback, today.today));
                goBack();
              }}
            />
          </View>
        }
      >
        {close}
        <MemoryStack members={members} />
        <FadeIn index={8} style={styles.center}>
          <AppText variant="overline" color={colors.terracotta}>
            {t('flashback.label')}
          </AppText>
          <AppText variant="title" align="center">
            {t('flashback.introTitle')}
          </AppText>
          <Squiggle width={96} />
        </FadeIn>
        <FadeIn index={12} style={styles.center}>
          <AppText align="center" color={colors.inkSoft}>
            {t('flashback.introBody', { count: familyStats(data).moments })}
          </AppText>
          <AppText variant="caption" align="center" color={colors.inkMuted}>
            {t('flashback.introHint')}
          </AppText>
          <Button small variant="ghost" icon="eye" iconPosition="left" label={t('flashback.peek')} onPress={() => setStage('peek')} />
        </FadeIn>
      </Screen>
    );
  }

  if (stage === 'peek') {
    return <Peek rounds={rounds} leftOut={leftOut} onToggle={togglePeek} onBack={() => setStage('intro')} />;
  }

  const round = shown[at];
  if (stage === 'end' || !round) {
    return (
      <Screen footer={<Button label={t('flashback.done')} onPress={() => goBack()} />}>
        {close}
        <FadeIn index={0} style={[styles.center, { marginTop: spacing.xxl }]}>
          <AvatarStack members={members} size={46} />
          <AppText variant="title" align="center">
            {t('flashback.closingTitle')}
          </AppText>
        </FadeIn>
        <FadeIn index={6}>
          <Card style={[styles.center, { paddingVertical: spacing.xxl }]}>
            <SameDayIcon name="chat" size={32} variant="duo" />
            <AppText variant="question" align="center">
              {t('flashback.closingQuestion')}
            </AppText>
          </Card>
        </FadeIn>
        <FadeIn index={12} style={styles.center}>
          <AppText color={colors.inkSoft} align="center">
            {t('flashback.closingBody')}
          </AppText>
          <DrawOn width={72} delay={900}>
            <HeartTrail scale={0.6} />
          </DrawOn>
          <AppText variant="quote" color={colors.terracotta} align="center">
            {t('common.slogan')}
          </AppText>
        </FadeIn>
      </Screen>
    );
  }

  return (
    <Round
      key={round.entryId}
      round={round}
      header={close}
      last={at === shown.length - 1}
      onNext={() => (at === shown.length - 1 ? setStage('end') : show(at + 1, shown))}
      onLeaveOut={() => leaveOut(round)}
    />
  );
}

/** One memory: guess or answer out loud, then see who said it and when. */
function Round({
  round,
  header,
  last,
  onNext,
  onLeaveOut,
}: {
  round: FlashbackRound;
  header: React.ReactNode;
  last: boolean;
  onNext: () => void;
  onLeaveOut: () => void;
}) {
  const { data, t, locale, dateLocale } = useApp();
  const [choice, setChoice] = useState<string | null>(null);
  const memberOf = (id: string) => data.family!.members.find((m) => m.id === id)!;
  const { quote } = round;
  const speaker = memberOf(quote.memberId);
  const name = speaker.firstName;
  const revealed = choice !== null;
  // Two or four people look best two by two.
  const pairs = round.kind === 'who' && (round.options.length === 2 || round.options.length === 4);
  const right = choice === quote.memberId;
  const quoted = round.kind === 'who' || revealed;
  const title =
    revealed && round.kind === 'who'
      ? t(right ? 'flashback.right' : 'flashback.wrong', { name })
      : revealed && round.kind === 'what'
        ? t('flashback.said', { name })
        : round.kind === 'who'
          ? t('flashback.whoTitle')
          : round.kind === 'what'
            ? t('flashback.whatTitle', { name })
            : revealed
              ? t('flashback.back')
              : t('flashback.stillTitle', { name });
  const hint =
    round.kind === 'who' ? t('flashback.whoHint') : round.kind === 'what' ? t('flashback.whatHint', { name }) : t('flashback.stillHint');

  return (
    <Screen
      footer={
        <View style={{ gap: spacing.xs }}>
          {revealed ? <Button label={t(last ? 'flashback.finish' : 'flashback.next')} icon="arrowRight" onPress={onNext} /> : null}
          {!revealed && round.kind === 'still' ? (
            <Button label={t('flashback.stillReveal')} icon="heart" onPress={() => setChoice(quote.memberId)} />
          ) : null}
          <Button small variant="ghost" label={t('flashback.skip')} onPress={onLeaveOut} />
        </View>
      }
    >
      {header}
      <ScrollToTop when={revealed} />
      <FadeIn index={0} style={{ gap: spacing.xs }}>
        <View accessibilityLiveRegion="polite">
          <AppText variant="title" accessibilityRole="header">
            {title}
          </AppText>
        </View>
        {!revealed ? <AppText color={colors.inkSoft}>{hint}</AppText> : null}
      </FadeIn>

      <FadeIn index={3}>
        <Card style={{ gap: spacing.md }}>
          <AppText variant={quoted ? 'label' : 'question'} color={quoted ? colors.inkMuted : colors.ink}>
            {questionText(round.questionId, locale)}
          </AppText>
          {quoted ? <Quote text={quote.text} /> : null}
          {revealed ? <Signature member={speaker} age={quote.age} group={quote.group} date={formatDate(round.date, dateLocale)} /> : null}
        </Card>
      </FadeIn>

      {round.kind === 'who' ? (
        <FadeIn index={6} style={styles.people}>
          {round.options.map((id) => {
            const m = memberOf(id);
            const on = revealed && id === quote.memberId;
            return (
              <PressableScale
                key={id}
                disabled={revealed}
                onPress={() => setChoice(id)}
                accessibilityLabel={m.firstName}
                accessibilityState={{ selected: on }}
                style={[styles.person, pairs && styles.pair, on && styles.personOn, revealed && !on && styles.quiet]}
              >
                <Avatar member={m} size={56} ring={on} />
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {m.firstName}
                </AppText>
              </PressableScale>
            );
          })}
        </FadeIn>
      ) : null}

      {round.kind === 'what' ? (
        <FadeIn index={6} style={{ gap: spacing.sm }}>
          {round.options.map((o) => {
            const on = revealed && o.memberId === quote.memberId;
            const m = memberOf(o.memberId);
            return (
              <PressableScale
                key={o.memberId}
                disabled={revealed}
                onPress={() => setChoice(o.memberId)}
                accessibilityLabel={revealed ? `${o.text}, ${m.firstName}` : o.text}
                accessibilityState={{ selected: on }}
                style={[styles.option, on && styles.personOn]}
              >
                <AppText variant="quote" style={{ flex: 1 }}>
                  “{o.text}”
                </AppText>
                {/* The other answers were real too: see whose they are. */}
                {revealed ? (
                  <View style={styles.owner}>
                    <Avatar member={m} size={28} />
                    <AppText variant="caption" color={colors.inkSoft}>
                      {m.firstName}
                    </AppText>
                  </View>
                ) : null}
              </PressableScale>
            );
          })}
        </FadeIn>
      ) : null}
    </Screen>
  );
}

/** Small screens: the answer appears at the top, also after a tap on a name further down. */
function ScrollToTop({ when }: { when: boolean }) {
  const scroll = useScreenScroll();
  useEffect(() => {
    if (when) scroll?.scrollBy(-10000);
  }, [when, scroll]);
  return null;
}

function Quote({ text }: { text: string }) {
  return (
    <View style={styles.quote}>
      <SameDayIcon name="quote" size={24} variant="duo" />
      <AppText variant="quote" style={text.length < 80 ? styles.big : undefined}>
        {text}
      </AppText>
    </View>
  );
}

function Signature({ member, age, group, date }: { member: FamilyMember; age?: number; group?: 'teen' | 'adult'; date: string }) {
  const { t } = useApp();
  return (
    <FadeIn index={2} style={styles.signature}>
      <Avatar member={member} size={36} />
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{member.firstName}</AppText>
        <AppText variant="caption" color={colors.inkMuted}>
          {[ageLabel(t, age, group), date].filter(Boolean).join(' · ')}
        </AppText>
      </View>
    </FadeIn>
  );
}

/** For a parent who wants to look first: leave out whatever is better not heard again. */
function Peek({
  rounds,
  leftOut,
  onToggle,
  onBack,
}: {
  rounds: FlashbackRound[];
  leftOut: string[];
  onToggle: (r: FlashbackRound) => void;
  onBack: () => void;
}) {
  const { data, t, locale } = useApp();
  return (
    <Screen footer={<Button label={t('common.done')} onPress={onBack} />}>
      <View style={styles.topBar}>
        <IconButton icon="chevronLeft" label={t('common.back')} onPress={onBack} />
      </View>
      <View style={{ gap: spacing.xs }}>
        <AppText variant="title">{t('flashback.peekTitle')}</AppText>
        <AppText color={colors.inkSoft}>{t('flashback.peekBody')}</AppText>
      </View>
      {rounds.map((r) => {
        const out = leftOut.includes(r.entryId);
        const quotes = r.kind === 'what' ? r.options : [r.quote];
        return (
          <Card key={r.entryId} tone={out ? 'muted' : 'surface'} style={{ gap: spacing.sm }}>
            <View style={[{ gap: spacing.sm }, out && styles.quiet]}>
              <AppText variant="label" color={colors.inkMuted}>
                {questionText(r.questionId, locale)}
              </AppText>
              {quotes.map((q) => (
                <AppText key={q.memberId} variant="body">
                  <AppText variant="bodyStrong">{data.family!.members.find((m) => m.id === q.memberId)?.firstName}: </AppText>
                  {q.text}
                </AppText>
              ))}
            </View>
            <Button
              small
              variant={out ? 'secondary' : 'ghost'}
              icon={out ? 'eye' : 'close'}
              iconPosition="left"
              style={{ alignSelf: 'flex-end' }}
              label={t(out ? 'flashback.putBack' : 'flashback.leaveOut')}
              onPress={() => onToggle(r)}
            />
          </Card>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  dots: { flexDirection: 'row', gap: 8 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.lineStrong },
  dotOn: { backgroundColor: colors.terracotta },
  center: { alignItems: 'center', gap: spacing.sm },
  quote: { gap: spacing.xs, backgroundColor: colors.ochreSoft, borderRadius: radii.md, padding: spacing.lg },
  big: { fontSize: 23, lineHeight: 32 },
  signature: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  people: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  person: {
    width: '30%',
    minWidth: 96,
    alignItems: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.xs,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  pair: { width: '47%' },
  personOn: { borderColor: colors.terracotta, backgroundColor: colors.terracottaSoft },
  quiet: { opacity: 0.45 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.lg,
    borderRadius: radii.lg,
    borderWidth: 2,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  owner: { alignItems: 'center', gap: 2 },
});
