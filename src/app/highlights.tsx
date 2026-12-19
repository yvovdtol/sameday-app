import { useState } from 'react';
import { KeyboardAvoidingView, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '@/components/avatars/Avatar';
import { FadeIn } from '@/components/FadeIn';
import { LeafSprig } from '@/components/icons/Doodles';
import { AppText, Button, IconButton, NO_WEB_OUTLINE } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { colors, fonts, radii, spacing } from '@/theme/tokens';
import { todayISO } from '@/utils/date';
import { goBack } from '@/utils/navigation';
import { useMomentsGate } from '@/state/useMomentsGate';

/**
 * Highlights of today: a separate, optional moment, independent of the daily
 * question. Every field may stay empty; saving never blocks anything else.
 */
function HighlightsScreenContent() {
  const insets = useSafeAreaInsets();
  const { data, t, actions } = useApp();
  const members = data.family?.members ?? [];
  const date = todayISO();

  const [texts, setTexts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      members.map((m) => [m.id, data.highlights.find((h) => h.date === date && h.memberId === m.id)?.text ?? '']),
    ),
  );

  const save = () => {
    actions.saveHighlights(date, texts);
    goBack();
  };

  return (
    <KeyboardAvoidingView style={styles.root} behavior="padding" keyboardVerticalOffset={-insets.bottom}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <AppText variant="heading" style={{ flex: 1 }}>
            {t('highlights.title')}
          </AppText>
          <IconButton icon="close" label={t('common.cancel')} onPress={() => goBack()} />
        </View>
        <View style={styles.intro}>
          <AppText color={colors.inkSoft} style={{ flex: 1 }}>
            {t('highlights.body')}
          </AppText>
          <LeafSprig scale={0.7} />
        </View>

        {members.map((m, i) => (
          <FadeIn key={m.id} index={i + 1} style={{ gap: spacing.xs }}>
            <View style={styles.memberRow}>
              <Avatar member={m} size={32} />
              <AppText variant="bodyStrong">{m.firstName}</AppText>
            </View>
            <TextInput
              importantForAutofill="no"
              value={texts[m.id] ?? ''}
              onChangeText={(v) => setTexts((x) => ({ ...x, [m.id]: v }))}
              placeholder={t('highlights.placeholder', { name: m.firstName })}
              placeholderTextColor={colors.inkFaint}
              selectionColor={colors.sage}
              accessibilityLabel={t('highlights.placeholder', { name: m.firstName })}
              multiline
              scrollEnabled
              maxLength={500}
              style={[styles.input, NO_WEB_OUTLINE]}
            />
          </FadeIn>
        ))}
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + spacing.sm }]}>
        <Button label={t('highlights.save')} icon="check" onPress={save} />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl, paddingBottom: spacing.xl, gap: spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  intro: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.md, marginTop: -spacing.sm },
  memberRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: {
    // Fixed height: nothing on the page grows or jumps while typing.
    height: 84,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: spacing.md,
    paddingTop: 12,
    paddingBottom: 12,
    fontFamily: fonts.body,
    fontSize: 16,
    lineHeight: 23,
    color: colors.ink,
    textAlignVertical: 'top',
  },
  footer: { paddingHorizontal: spacing.xl, paddingTop: spacing.sm, backgroundColor: colors.background },
});

/** Needs the free beta or a subscription; otherwise the subscription screen opens. */
export default function HighlightsScreen() {
  const gate = useMomentsGate();
  return gate ?? <HighlightsScreenContent />;
}
