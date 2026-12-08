import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn as RFadeIn, LinearTransition, SlideInRight, ZoomIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { HeartTrail, SparkleCluster } from '@/components/icons/Doodles';
import { AppText, Button, Card, Icon, IconButton, Progress, TextField } from '@/components/ui';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { questionText, speakingOrder } from '@/domain/questionEngine';
import type { Answer, Entry, FamilyMember } from '@/domain/types';
import { useApp } from '@/state/AppProvider';
import { useToday } from '@/state/useToday';
import { colors, spacing } from '@/theme/tokens';
import { ageOn } from '@/utils/date';
import { createId } from '@/utils/random';

type Phase = { kind: 'order' } | { kind: 'turn'; index: number } | { kind: 'done' };

/** 5. Answer flow with a rotating speaking order. */
export default function AnswerScreen() {
  const insets = useSafeAreaInsets();
  const { data, t, locale, actions } = useApp();
  const today = useToday();
  const members = useMemo(() => data.family?.members ?? [], [data.family]);
  const question = QUESTIONS_BY_ID[today.questionId] ?? today.daily.question;

  const [round, setRound] = useState(0);
  const [entry, setEntry] = useState<Entry | undefined>(today.entry);

  const order: FamilyMember[] = useMemo(() => {
    if (entry) {
      return entry.speakingOrder
        .map((id) => members.find((m) => m.id === id))
        .filter((m): m is FamilyMember => !!m);
    }
    return speakingOrder(members, today.today, round);
  }, [entry, members, today.today, round]);

  const firstOpen = entry ? order.findIndex((m) => !entry.answers.some((a) => a.memberId === m.id)) : 0;
  const [phase, setPhase] = useState<Phase>(() =>
    today.entry ? (firstOpen === -1 ? { kind: 'done' } : { kind: 'turn', index: firstOpen }) : { kind: 'order' },
  );

  const [highlight, setHighlight] = useState('');
  const [answer, setAnswer] = useState('');

  const close = () => router.back();

  const begin = () => {
    const created: Entry = entry ?? {
      id: createId(),
      date: today.today,
      questionId: question.id,
      // The language of this evening's answers; they are never translated later.
      locale,
      speakingOrder: order.map((m) => m.id),
      answers: [],
    };
    setEntry(created);
    actions.saveEntry(created);
    setPhase({ kind: 'turn', index: 0 });
  };

  const commitTurn = (skip: boolean) => {
    if (phase.kind !== 'turn' || !entry) return;
    const member = order[phase.index];
    const a: Answer = {
      memberId: member.id,
      ageAtAnswer: ageOn(member.birthDate, today.today),
      highlight: skip ? undefined : highlight.trim() || undefined,
      answer: skip ? undefined : answer.trim() || undefined,
    };
    const next: Entry = { ...entry, answers: [...entry.answers.filter((x) => x.memberId !== member.id), a] };
    setEntry(next);
    actions.saveEntry(next);
    setHighlight('');
    setAnswer('');
    const nextIndex = order.findIndex((m, i) => i > phase.index && !next.answers.some((x) => x.memberId === m.id));
    setPhase(nextIndex === -1 ? { kind: 'done' } : { kind: 'turn', index: nextIndex });
  };

  const answeredCount = entry?.answers.length ?? 0;

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Top bar */}
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <IconButton icon="close" label={t('common.cancel')} onPress={close} />
        <AppText variant="label" color={colors.inkMuted}>
          {phase.kind === 'turn'
            ? t('answer.progress', { current: answeredCount + 1, total: order.length })
            : t('answer.title')}
        </AppText>
        <View style={{ width: 44 }} />
      </View>
      {phase.kind === 'turn' ? (
        <View style={{ paddingHorizontal: spacing.xl }}>
          <Progress value={answeredCount / Math.max(order.length, 1)} />
        </View>
      ) : null}

      <ScrollView
        contentContainerStyle={[styles.scroll, { paddingBottom: insets.bottom + spacing.xl }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {phase.kind === 'order' ? (
          <>
            <FadeIn index={0} style={{ gap: spacing.sm }}>
              <AppText variant="overline" color={colors.terracotta}>
                {t('today.questionLabel')}
              </AppText>
              <AppText variant="question">{questionText(question, locale)}</AppText>
            </FadeIn>

            <FadeIn index={1}>
              <Card style={{ gap: spacing.md }}>
                <View style={styles.rowBetween}>
                  <AppText variant="overline" color={colors.inkMuted}>
                    {t('answer.orderTitle')}
                  </AppText>
                  {!entry ? (
                    <Button
                      small
                      variant="secondary"
                      icon="shuffle"
                      iconPosition="left"
                      label={t('answer.reshuffle')}
                      onPress={() => setRound((r) => r + 1)}
                    />
                  ) : null}
                </View>
                {order.map((m, i) => (
                  <Animated.View
                    key={`${m.id}-${round}`}
                    entering={RFadeIn.delay(i * 60).duration(300)}
                    layout={LinearTransition.springify().damping(18)}
                    style={styles.orderRow}
                  >
                    <View style={[styles.orderNumber, i === 0 && { backgroundColor: colors.ink }]}>
                      <AppText variant="label" color={i === 0 ? colors.onAccent : colors.inkSoft}>
                        {i + 1}
                      </AppText>
                    </View>
                    <Avatar member={m} size={40} />
                    <AppText variant="bodyStrong" style={{ flex: 1 }}>
                      {m.firstName}
                    </AppText>
                    <AppText variant="caption" color={colors.inkMuted}>
                      {t('common.yearsShort', { age: ageOn(m.birthDate) })}
                    </AppText>
                  </Animated.View>
                ))}
              </Card>
            </FadeIn>

            <FadeIn index={2}>
              <Button label={t('today.start')} icon="arrowRight" onPress={begin} disabled={order.length === 0} />
            </FadeIn>
          </>
        ) : null}

        {phase.kind === 'turn' && order[phase.index] ? (
          <Turn
            key={order[phase.index].id}
            member={order[phase.index]}
            questionLine={questionText(
              question,
              locale,
              ageOn(order[phase.index].birthDate),
              data.settings.ageAdaptive,
            )}
            highlight={highlight}
            answer={answer}
            onHighlight={setHighlight}
            onAnswer={setAnswer}
            isLast={answeredCount + 1 >= order.length}
            onNext={() => commitTurn(false)}
            onSkip={() => commitTurn(true)}
            upNext={order.filter((m) => !entry?.answers.some((a) => a.memberId === m.id) && m.id !== order[phase.index].id)}
          />
        ) : null}

        {phase.kind === 'done' ? (
          <View style={styles.done}>
            <View>
              <Animated.View entering={ZoomIn.springify().damping(14)} style={styles.doneBadge}>
                <Icon name="check" size={40} color={colors.onAccent} strokeWidth={2.4} />
              </Animated.View>
              <SparkleCluster scale={0.9} style={styles.doneSparkles} />
              <HeartTrail scale={0.55} style={styles.doneTrail} />
            </View>
            <FadeIn index={1} style={{ gap: spacing.sm, alignItems: 'center' }}>
              <AppText variant="title" align="center">
                {t('answer.savedTitle')}
              </AppText>
              <AppText color={colors.inkSoft} align="center" style={{ maxWidth: 300 }}>
                {t('answer.savedBody')}
              </AppText>
            </FadeIn>
            <FadeIn index={2} style={{ alignSelf: 'stretch', gap: spacing.sm, marginTop: spacing.lg }}>
              {today.daily.previous ? (
                <Button
                  label={t('answer.viewCompare')}
                  icon="compare"
                  onPress={() => router.replace({ pathname: '/compare', params: { questionId: question.id } })}
                />
              ) : null}
              <Button
                label={t('answer.backToToday')}
                variant={today.daily.previous ? 'secondary' : 'primary'}
                onPress={close}
              />
            </FadeIn>
          </View>
        ) : null}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

interface TurnProps {
  member: FamilyMember;
  questionLine: string;
  highlight: string;
  answer: string;
  onHighlight: (v: string) => void;
  onAnswer: (v: string) => void;
  isLast: boolean;
  onNext: () => void;
  onSkip: () => void;
  upNext: FamilyMember[];
}

function Turn({ member, questionLine, highlight, answer, onHighlight, onAnswer, isLast, onNext, onSkip, upNext }: TurnProps) {
  const { t } = useApp();
  return (
    <Animated.View entering={SlideInRight.springify().damping(20)} style={{ gap: spacing.lg }}>
      <View style={styles.speaker}>
        <Animated.View entering={ZoomIn.delay(120).springify().damping(12)}>
          <Avatar member={member} size={88} ring />
        </Animated.View>
        <AppText variant="title" align="center">
          {t('answer.turn', { name: member.firstName })}
        </AppText>
      </View>

      <Card tone="muted" style={{ gap: spacing.xs, paddingVertical: spacing.lg }}>
        <AppText variant="overline" color={colors.terracotta}>
          {t('today.questionLabel')}
        </AppText>
        <AppText variant="heading">{questionLine}</AppText>
      </Card>

      <TextField
        label={t('answer.answer')}
        placeholder={t('answer.answerPlaceholder', { name: member.firstName })}
        value={answer}
        onChangeText={onAnswer}
        multiline
        maxLength={1000}
      />
      <TextField
        label={t('answer.highlight')}
        placeholder={t('answer.highlightPlaceholder')}
        value={highlight}
        onChangeText={onHighlight}
        multiline
        maxLength={500}
        style={{ minHeight: 72 }}
      />

      <View style={{ gap: spacing.xs }}>
        <Button label={isLast ? t('answer.finish') : t('answer.next')} icon={isLast ? 'check' : 'arrowRight'} onPress={onNext} />
        <Button label={t('common.skip')} variant="ghost" onPress={onSkip} />
      </View>

      {upNext.length > 0 ? (
        <View style={styles.upNext}>
          {upNext.map((m) => (
            <Avatar key={m.id} member={m} size={26} style={{ opacity: 0.7 }} />
          ))}
        </View>
      ) : null}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, gap: spacing.lg },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  orderNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  speaker: { alignItems: 'center', gap: spacing.md, marginTop: spacing.sm },
  upNext: { flexDirection: 'row', justifyContent: 'center', gap: 6 },
  done: { alignItems: 'center', gap: spacing.lg, paddingTop: spacing.xxxl },
  doneSparkles: { position: 'absolute', right: -48, top: -26 },
  doneTrail: { position: 'absolute', left: -78, bottom: -6 },
  doneBadge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
