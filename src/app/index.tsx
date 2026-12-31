import { Redirect, router } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { Squiggle } from '@/components/icons/Doodles';
import { LogoMark, Wordmark } from '@/components/Logo';
import { RecoverScreen } from '@/components/RecoverScreen';
import { AppText, Button, Icon, Screen } from '@/components/ui';
import { LEGAL } from '@/config/legal';
import { termsCurrent } from '@/services/terms';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';

/**
 * Splits "…[terms]…[privacy]…" into plain text and links, so each language
 * can put the links where its grammar wants them. Link 0 = terms, 1 = privacy.
 */
function linkParts(text: string): { text: string; link: number | null }[] {
  const parts: { text: string; link: number | null }[] = [];
  let link = 0;
  for (const [i, piece] of text.split(/\[|\]/).entries()) {
    if (piece) parts.push({ text: piece, link: i % 2 === 1 ? link : null });
    if (i % 2 === 1) link++;
  }
  return parts;
}

/** 1. Welcome screen */
export default function WelcomeScreen() {
  const { data, loadFailed, t, actions, profile, terms } = useApp();

  if (loadFailed) return <RecoverScreen />;

  if (data.onboarded) return <Redirect href="/today" />;

  const hasDraft = !!data.family;
  // Explicit acceptance of the terms (not a GDPR consent): version and date are kept on this device only.
  const accepted = termsCurrent(terms, LEGAL.version);

  return (
    <Screen
      scroll={false}
      contentStyle={styles.content}
      footer={
        <FadeIn index={4} style={{ gap: spacing.sm }}>
          {accepted ? (
            <>
              <Button
                label={t('welcome.start')}
                icon="arrowRight"
                onPress={() => {
                  // New families start with a short "why"; a family half-way picks up where it was.
                  if (hasDraft) return router.push('/onboarding');
                  actions.startOnboarding();
                  router.push('/onboarding/welcome');
                }}
              />
              {/* The fictional example family is for development and tests only:
                  in the app it led to a family people could not easily leave. */}
              {__DEV__ ? (
                <Button
                  label={t('welcome.demo')}
                  variant="ghost"
                  onPress={() => {
                    actions.loadDemo();
                    router.replace('/today');
                  }}
                />
              ) : null}
              <Button small variant="ghost" label={t('welcome.restore')} onPress={() => router.push('/restore')} />
            </>
          ) : (
            <>
              <AppText variant="caption" color={colors.inkMuted} align="center">
                {linkParts(t('welcome.agree')).map((part, i) =>
                  part.link === null ? (
                    part.text
                  ) : (
                    <AppText
                      key={i}
                      variant="caption"
                      color={colors.inkSoft}
                      style={{ textDecorationLine: 'underline' }}
                      accessibilityRole="link"
                      onPress={() => router.push({ pathname: '/legal', params: { doc: part.link === 0 ? 'terms' : 'privacy' } })}
                    >
                      {part.text}
                    </AppText>
                  ),
                )}
              </AppText>
              <Button
                label={t('welcome.accept')}
                icon="arrowRight"
                disabled={terms === undefined}
                onPress={() => void actions.acceptTerms()}
              />
            </>
          )}
          {profile === 'test' ? (
            <Button small variant="secondary" icon="user" iconPosition="left" label={t('account.title')} onPress={() => router.push('/account')} />
          ) : null}
          {profile === 'test' ? (
            <Button
              small
              variant="ghost"
              label={`${t('profile.badge')} – ${t('profile.backToOwn')}`}
              onPress={() => void actions.setProfile('main')}
            />
          ) : null}
          <View style={styles.privacy}>
            <Icon name="lock" size={14} color={colors.inkMuted} />
            <AppText variant="caption" color={colors.inkMuted}>
              {t('welcome.privacy')}
            </AppText>
          </View>
        </FadeIn>
      }
    >
      <View style={styles.hero}>
        <FadeIn index={0}>
          <LogoMark size={120} />
        </FadeIn>
        <FadeIn index={1} style={{ alignItems: 'center', gap: spacing.sm }}>
          <Wordmark size={48} />
          <AppText variant="quote" color={colors.terracotta} align="center">
            {t('common.slogan')}
          </AppText>
          <Squiggle width={88} />
        </FadeIn>
        <FadeIn index={2}>
          <AppText variant="body" color={colors.inkSoft} align="center" style={styles.tagline}>
            {t('welcome.tagline')}
          </AppText>
        </FadeIn>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { justifyContent: 'center' },
  hero: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.xl },
  tagline: { maxWidth: 320 },
  privacy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: spacing.xs },
});
