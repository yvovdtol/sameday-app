import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import Animated from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatars/Avatar';
import { TableSeats } from '@/components/TableSeats';
import { HeartTrail } from '@/components/icons/Doodles';
import { AppText, Button, Card, Icon, IconButton, NO_WEB_OUTLINE, Progress } from '@/components/ui';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { followUpsFor, latestEntryFor, questionText, speakingOrder } from '@/domain/questionEngine';
import { revealSubtitle } from '@/domain/reveal';
import type { Answer, Entry, FamilyMember, Guest } from '@/domain/types';
import { QuestionFeedbackRow } from '@/components/QuestionFeedbackRow';
import { useApp } from '@/state/AppProvider';
import { usePersistentDrafts } from '@/state/drafts';
import { SpeakButton } from '@/components/SpeakButton';
import { useToday } from '@/state/useToday';
import { GUEST_NAME_MAX, MAX_GUESTS, activeMembers, guestAsMember, isGuest, peopleOf } from '@/domain/family';
import { fadeIn, fadeOut, useCrossfade, usePop } from '@/theme/motion';
import { DrawOn } from '@/components/DrawOn';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { answerStamp, questionAge } from '@/domain/age';
import { createId } from '@/utils/random';
import { goBack } from '@/utils/navigation';
import { completedQuestions } from '@/domain/review';
import { maybeRequestReview } from '@/services/review';
import { useMomentsGate } from '@/state/useMomentsGate';

type Stage = 'order' | 'turn' | 'done';

const sameIds = (a: FamilyMember[], b: FamilyMember[]) =>
  a.length === b.length && a.every((m, i) => m.id === b[i].id);

const isOpen = (m: FamilyMember, e: Entry | undefined) => !e?.answers.some((a) => a.memberId === m.id);

/**
 * 5. Answer flow with a rotating speaking order.
 *
 * Calm by design: the top bar and tonight's question never move. Only what
 * really changes (whose turn it is, the answer field, the stage) crossfades.
 * There is one answer field for the whole evening, so the keyboard stays open
 * while the turn passes to the next person. Nothing scrolls by itself.
 */
function AnswerScreenContent() {
  const insets = useSafeAreaInsets();
  const { data, t, locale, actions } = useApp();
  const today = useToday();
  const members = useMemo(() => activeMembers(data.family), [data.family]);
  const question = QUESTIONS_BY_ID[today.questionId] ?? today.daily.question;

  const [round, setRound] = useState(0);
  const [entry, setEntry] = useState<Entry | undefined>(today.entry);
  // Visitors at the table tonight only. They are added before the conversation starts.
  const [guests, setGuests] = useState<Guest[]>(today.entry?.guests ?? []);
  const everyone = useMemo(
    () => peopleOf(entry ?? { guests }, data.family?.members ?? []),
    [entry, guests, data.family],
  );

  const order: FamilyMember[] = useMemo(() => {
    if (entry) {
      return entry.speakingOrder
        .map((id) => everyone.find((m) => m.id === id))
        .filter((m): m is FamilyMember => !!m);
    }
    // Visitors take their turn after the family.
    return [...speakingOrder(members, today.today, round, data.entries), ...guests.map(guestAsMember)];
  }, [entry, everyone, members, guests, today.today, round, data.entries]);

  // Who is not at the table tonight (chosen before the conversation starts).
  const [absent, setAbsent] = useState<string[]>([]);
  const present = useMemo(() => order.filter((m) => !absent.includes(m.id)), [order, absent]);

  const [stage, setStage] = useState<Stage>(() => {
    if (!today.entry) return 'order';
    return order.some((m) => isOpen(m, today.entry)) ? 'turn' : 'done';
  });
  const [activeId, setActiveId] = useState<string | null>(() =>
    today.entry ? (order.find((m) => isOpen(m, today.entry))?.id ?? null) : null,
  );
  // Drafts per person, kept on the device until saved, so nothing gets lost.
  const { drafts, setDraft, clearDraft } = usePersistentDrafts(`answers:${today.today}`);
  const [talkOpen, setTalkOpen] = useState(false);

  // Crossfades: the stage below the question, and the person within a turn.
  const stageFade = useCrossfade(stage);
  const personFade = useCrossfade(activeId);
  const orderFade = useCrossfade(order, sameIds);

  const shownStage = stageFade.shown;
  const shownMember = order.find((m) => m.id === personFade.shown) ?? null;
  // The answer field always belongs to whoever's turn it is right now – never
  // to the person still fading out – so nothing typed can land with the wrong person.
  const activeMember = order.find((m) => m.id === activeId) ?? shownMember;
  const answeredCount = entry?.answers.length ?? 0;
  const isLast = answeredCount + 1 >= order.length;

  const close = () => goBack();
  // After a finished, saved conversation and back on Today: the one quiet
  // moment where the store may be asked for a rating (rules in domain/review).
  const closeAfterDone = () => {
    const completed = completedQuestions(data.entries);
    goBack();
    setTimeout(() => void maybeRequestReview(completed), 1200);
  };
  // A question the family answered before: the old answers stay hidden until
  // everyone has answered (or was skipped) tonight, then they are revealed.
  const returning = useMemo(
    () => latestEntryFor(question.id, data.entries.filter((e) => e.answers.some((a) => a.answer)), today.today),
    [question.id, data.entries, today.today],
  );

  const begin = () => {
    const created: Entry = entry ?? {
      id: createId(),
      date: today.today,
      questionId: question.id,
      // The language of this evening's answers; they are never translated later.
      locale,
      speakingOrder: present.map((m) => m.id),
      answers: [],
      ...(absent.length ? { absent } : null),
      ...(guests.length ? { guests } : null),
    };
    setEntry(created);
    actions.saveEntry(created);
    setActiveId(created.speakingOrder[0] ?? null);
    setStage('turn');
  };

  const commitTurn = (skip: boolean) => {
    if (stage !== 'turn' || !entry || !activeId) return;
    const member = order.find((m) => m.id === activeId);
    if (!member) return;
    const text = (drafts[member.id] ?? '').trim();
    const a: Answer = {
      memberId: member.id,
      // Visitors get no age or category: they are not part of the family.
      ...(isGuest(entry, member.id) ? null : answerStamp(member, today.today)),
      answer: skip ? undefined : text || undefined,
    };
    const next: Entry = { ...entry, answers: [...entry.answers.filter((x) => x.memberId !== member.id), a] };
    setEntry(next);
    actions.saveEntry(next);
    clearDraft(member.id);
    const from = order.indexOf(member);
    const following = order.find((m, i) => i > from && isOpen(m, next)) ?? order.find((m) => isOpen(m, next));
    if (following) {
      // The field stays mounted (and focused): only its content crossfades.
      setActiveId(following.id);
    } else {
      Keyboard.dismiss();
      // A soft tap on the phone when everyone has had their turn.
      if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => undefined);
      setStage('done');
    }
  };

  const progressValue = stage === 'done' ? 1 : answeredCount / Math.max(order.length, 1);
  const topLabel =
    stage === 'turn'
      ? t('answer.progress', { current: Math.min(answeredCount + 1, order.length), total: order.length })
      : t('answer.title');

  return (
    <KeyboardAvoidingView
      style={styles.root}
      // Android is edge-to-edge: the window no longer resizes for the keyboard,
      // so both platforms use padding. The offset keeps the footer snug on it.
      behavior="padding"
      keyboardVerticalOffset={-insets.bottom}
    >
      {/* Top bar: fixed. */}
      <View style={[styles.topBar, { paddingTop: insets.top + spacing.sm }]}>
        <IconButton icon="close" label={t('common.cancel')} onPress={close} />
        <AppText variant="label" color={colors.inkMuted}>
          {topLabel}
        </AppText>
        <View style={{ width: 44 }} />
      </View>
      <View style={styles.progress}>
        <Progress value={progressValue} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="none"
        automaticallyAdjustKeyboardInsets={false}
        showsVerticalScrollIndicator={false}
      >
        {/* Tonight's question: same place and wording in every stage. */}
        <Animated.View entering={fadeIn()} style={styles.question}>
          <AppText variant="overline" color={colors.terracotta}>
            {t('today.questionLabel')}
          </AppText>
          <AppText variant="question" accessibilityRole="header">
            {questionText(question, locale)}
          </AppText>
        </Animated.View>

        <Animated.View style={stageFade.style}>
          {shownStage === 'order' ? (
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
              <TableSeats members={present} activeId={present[0]?.id ?? null} />
              <Animated.View style={[orderFade.style, { gap: spacing.md }]}>
                {orderFade.shown.map((m) => {
                  const away = absent.includes(m.id);
                  const place = present.findIndex((p) => p.id === m.id);
                  const guest = guests.some((g) => g.id === m.id);
                  return (
                    <Pressable
                      key={m.id}
                      disabled={!!entry}
                      onPress={() =>
                        guest
                          ? setGuests((gs) => gs.filter((g) => g.id !== m.id))
                          : setAbsent((a) => (a.includes(m.id) ? a.filter((x) => x !== m.id) : [...a, m.id]))
                      }
                      accessibilityRole={guest ? 'button' : 'checkbox'}
                      accessibilityState={guest ? undefined : { checked: !away }}
                      accessibilityLabel={guest ? t('answer.removeGuest', { name: m.firstName }) : m.firstName}
                      style={[styles.orderRow, away && { opacity: 0.45 }]}
                    >
                      <View style={[styles.orderNumber, place === 0 && { backgroundColor: colors.ink }]}>
                        <AppText variant="label" color={place === 0 ? colors.onAccent : colors.inkSoft}>
                          {away ? '–' : place + 1}
                        </AppText>
                      </View>
                      <Avatar member={m} size={40} />
                      <AppText variant="bodyStrong" style={{ flex: 1 }}>
                        {m.firstName}
                      </AppText>
                      {away ? (
                        <AppText variant="caption" color={colors.inkMuted}>
                          {t('answer.absent')}
                        </AppText>
                      ) : null}
                      {guest ? (
                        <>
                          <AppText variant="caption" color={colors.inkMuted}>
                            {t('answer.guest')}
                          </AppText>
                          <Icon name="close" size={16} color={colors.inkMuted} />
                        </>
                      ) : null}
                    </Pressable>
                  );
                })}
              </Animated.View>
              {!entry && order.length > 1 ? (
                <AppText variant="caption" color={colors.inkMuted}>
                  {present.length === 0 ? t('answer.allAbsent') : t('answer.absentHint')}
                </AppText>
              ) : null}
              {!entry && guests.length < MAX_GUESTS ? (
                <AddGuest onAdd={(name) => setGuests((gs) => [...gs, { id: `guest-${createId()}`, name }])} />
              ) : null}
            </Card>
          ) : null}

          {shownStage === 'turn' && shownMember ? (
            <View style={{ gap: spacing.md }}>
              <TableSeats
                members={order.filter((m) => entry?.speakingOrder.includes(m.id))}
                activeId={activeId}
                doneIds={entry?.answers.map((a) => a.memberId) ?? []}
                size={200}
              />
              {/* Whose turn: a quiet row of fixed height. */}
              <Animated.View style={[styles.speaker, personFade.style]} accessibilityLiveRegion="polite">
                <Avatar member={shownMember} size={44} />
                <AppText variant="heading" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85} style={{ flex: 1 }}>
                  {t('answer.turn', { name: shownMember.firstName })}
                </AppText>
              </Animated.View>

              {/* One answer field for the whole evening. It never fades or moves,
                  so typing is never disturbed; only the speaker row above fades. */}
              <View style={styles.field}>
                <TextInput
                  importantForAutofill="no"
                  value={drafts[activeMember!.id] ?? ''}
                  onChangeText={(v) => setDraft(activeMember!.id, v)}
                  placeholder={t('answer.answerPlaceholder', { name: activeMember!.firstName })}
                  placeholderTextColor={colors.inkFaint}
                  selectionColor={colors.terracotta}
                  accessibilityLabel={t('answer.answer')}
                  multiline
                  scrollEnabled
                  maxLength={1000}
                  style={[styles.input, NO_WEB_OUTLINE]}
                />
                {/* Tap to Speak, small at the bottom right inside the field:
                    only where the phone can do it on the device itself. */}
                <SpeakButton
                  key={activeMember!.id}
                  text={drafts[activeMember!.id] ?? ''}
                  onText={(v) => setDraft(activeMember!.id, v)}
                  name={activeMember!.firstName}
                  explain
                />
              </View>

              <Animated.View style={[personFade.style, { gap: spacing.sm }]}>
                <TurnExtras
                  member={shownMember}
                  questionId={question.id}
                  open={talkOpen}
                  onToggle={() => setTalkOpen((o) => !o)}
                />
              </Animated.View>
            </View>
          ) : null}

          {shownStage === 'done' ? (
            <View style={styles.done}>
              <DoneMark />
              {returning ? (
                <>
                  <AppText variant="title" align="center">
                    {t('reveal.title')}
                  </AppText>
                  <AppText color={colors.inkSoft} align="center" style={{ maxWidth: 300 }}>
                    {revealSubtitle(t, returning.date, today.today)}
                  </AppText>
                </>
              ) : (
                <>
                  <AppText variant="title" align="center">
                    {t('answer.savedTitle')}
                  </AppText>
                  <AppText color={colors.inkSoft} align="center" style={{ maxWidth: 300 }}>
                    {t(data.settings.resurfaceAfter === 'halfYear' ? 'answer.savedBodyHalfYear' : 'answer.savedBody')}
                  </AppText>
                </>
              )}
              {entry ? (
                <View style={{ marginTop: spacing.lg }}>
                  <QuestionFeedbackRow entryId={entry.id} />
                </View>
              ) : null}
            </View>
          ) : null}
        </Animated.View>
      </ScrollView>

      {/* Footer: always in the same place, just above the keyboard when it is open. */}
      <Animated.View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }, stageFade.style]}>
        {shownStage === 'order' ? (
          <Button label={t('today.start')} icon="arrowRight" onPress={begin} disabled={present.length === 0} />
        ) : null}
        {shownStage === 'turn' ? (
          <View style={styles.footerRow}>
            <Button label={t('common.skip')} variant="ghost" onPress={() => commitTurn(true)} style={styles.skip} />
            <Button
              label={isLast ? t('answer.finish') : t('answer.next')}
              icon={isLast ? 'check' : 'arrowRight'}
              onPress={() => commitTurn(false)}
              style={{ flex: 1 }}
            />
          </View>
        ) : null}
        {shownStage === 'done' ? (
          <View style={{ gap: spacing.sm }}>
            {returning ? (
              <Button
                label={t('reveal.button')}
                icon="yearLoop"
                onPress={() => router.replace({ pathname: '/compare', params: { questionId: question.id, reveal: '1' } })}
              />
            ) : null}
            <Button
              label={t('answer.backToToday')}
              variant={returning ? 'secondary' : 'primary'}
              onPress={closeAfterDone}
            />
          </View>
        ) : null}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

interface TurnExtrasProps {
  member: FamilyMember;
  questionId: string;
  open: boolean;
  onToggle: () => void;
}

/**
 * Below the answer field, so it can never push anything above it:
 * the simpler wording for a young child, and the optional "keep talking"
 * follow-ups (collapsed by default, never saved).
 */
function TurnExtras({ member, questionId, open, onToggle }: TurnExtrasProps) {
  const { t, locale, data } = useApp();
  const age = questionAge(member);
  const ageAdaptive = data.settings.ageAdaptive;
  const plain = questionText(questionId, locale);
  const forMember = questionText(questionId, locale, age, ageAdaptive);
  const followUps = followUpsFor(questionId, locale, age, ageAdaptive);

  return (
    <>
      {forMember !== plain ? (
        <View style={styles.young}>
          <Icon name="sprout" size={16} color={colors.sage} />
          <AppText variant="body" color={colors.inkSoft} style={{ flex: 1 }}>
            {t('answer.forYoung', { name: member.firstName, question: forMember })}
          </AppText>
        </View>
      ) : null}

      {followUps.length > 0 ? (
        <View>
          <Pressable
            onPress={onToggle}
            accessibilityRole="button"
            accessibilityState={{ expanded: open }}
            hitSlop={8}
            style={({ pressed }) => [styles.talkToggle, pressed && { opacity: 0.6 }]}
          >
            <Icon name="chat" size={18} color={colors.inkSoft} />
            <AppText variant="label" color={colors.inkSoft}>
              {t('answer.talkMore')}
            </AppText>
            <Icon name={open ? 'chevronUp' : 'chevronDown'} size={16} color={colors.inkMuted} />
          </Pressable>
          {open ? (
            <Animated.View entering={fadeIn()} exiting={fadeOut()} style={styles.talkList}>
              <AppText variant="caption" color={colors.inkMuted}>
                {t('answer.talkMoreHint')}
              </AppText>
              {followUps.map((f) => (
                <View key={f} style={styles.talkRow}>
                  <View style={styles.talkDot} />
                  <AppText variant="body" style={{ flex: 1 }}>
                    {f}
                  </AppText>
                </View>
              ))}
            </Animated.View>
          ) : null}
        </View>
      ) : null}
    </>
  );
}

/**
 * "Someone visiting?": a quiet link below the speaking order that opens one
 * name field. The visitor takes part tonight only and is never added to the family.
 */
function AddGuest({ onAdd }: { onAdd: (name: string) => void }) {
  const { t } = useApp();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const add = () => {
    const clean = name.trim();
    if (!clean) return;
    onAdd(clean);
    // The field stays open, so a second or third visitor can follow right away.
    setName('');
  };

  if (!open) {
    return (
      <Pressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        hitSlop={8}
        style={({ pressed }) => [styles.guestLink, pressed && { opacity: 0.6 }]}
      >
        <Icon name="plus" size={13} color={colors.inkMuted} />
        <AppText variant="caption" color={colors.inkMuted}>
          {t('answer.addGuest')}
        </AppText>
      </Pressable>
    );
  }
  return (
    <Animated.View entering={fadeIn()} style={{ gap: spacing.xs }}>
      <View style={styles.guestRow}>
        <TextInput
          autoFocus
          importantForAutofill="no"
          autoComplete="off"
          value={name}
          onChangeText={setName}
          onSubmitEditing={add}
          submitBehavior="submit"
          returnKeyType="done"
          placeholder={t('answer.guestPlaceholder')}
          placeholderTextColor={colors.inkFaint}
          selectionColor={colors.terracotta}
          accessibilityLabel={t('answer.guestPlaceholder')}
          maxLength={GUEST_NAME_MAX}
          style={[styles.guestInput, NO_WEB_OUTLINE]}
        />
        <Button small label={t('answer.guestAdd')} onPress={add} disabled={!name.trim()} />
      </View>
      <AppText variant="caption" color={colors.inkMuted}>
        {t('answer.guestHint')}
      </AppText>
    </Animated.View>
  );
}

/** The check mark that pops in when everyone has answered, with a heart trail drawing beside it. */
function DoneMark() {
  const pop = usePop(120);
  return (
    <View>
      <Animated.View style={[styles.doneBadge, pop]}>
        <Icon name="check" size={36} color={colors.onAccent} strokeWidth={2.4} />
      </Animated.View>
      <View style={styles.doneTrail}>
        <DrawOn width={Math.ceil(120 * 0.55)} delay={450} duration={900}>
          <HeartTrail scale={0.55} />
        </DrawOn>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.sm,
  },
  progress: { paddingHorizontal: spacing.xl },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg },
  question: { gap: spacing.xs },
  rowBetween: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm },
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
  speaker: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, height: 48 },
  // The field's box: the text input, and the small microphone row below it.
  // Fixed height: long answers scroll inside, the page never grows or jumps.
  field: {
    height: 136,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  input: {
    flex: 1,
    paddingHorizontal: spacing.md,
    paddingTop: 14,
    paddingBottom: 6,
    fontFamily: fonts.body,
    fontSize: 17,
    lineHeight: 24,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  young: {
    flexDirection: 'row',
    gap: spacing.xs,
    alignItems: 'flex-start',
    backgroundColor: colors.ochreSoft,
    borderRadius: radii.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  guestLink: { flexDirection: 'row', alignItems: 'center', gap: 4, alignSelf: 'flex-start', paddingVertical: 2 },
  guestRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  guestInput: {
    flex: 1,
    minWidth: 0,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    fontFamily: fonts.body,
    fontSize: 16,
    color: colors.ink,
  },
  talkToggle: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', paddingVertical: 6 },
  talkList: {
    gap: spacing.sm,
    marginTop: spacing.xs,
    padding: spacing.md,
    borderRadius: radii.md,
    backgroundColor: colors.surfaceMuted,
  },
  talkRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' },
  talkDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.terracotta, marginTop: 9 },
  done: { alignItems: 'center', gap: spacing.md, paddingTop: spacing.xl },
  doneTrail: { position: 'absolute', left: -78, bottom: -6 },
  doneBadge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: colors.sage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.sm,
    backgroundColor: colors.background,
  },
  footerRow: { flexDirection: 'row', gap: spacing.sm, alignItems: 'center' },
  skip: { paddingHorizontal: spacing.md },
});

/** Needs the free beta or a subscription; otherwise the subscription screen opens. */
export default function AnswerScreen() {
  const gate = useMomentsGate();
  return gate ?? <AnswerScreenContent />;
}
