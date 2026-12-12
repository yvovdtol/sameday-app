import { Redirect, router } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { SparkleCluster, Squiggle } from '@/components/icons/Doodles';
import { LogoMark, Wordmark } from '@/components/Logo';
import { AppText, Button, Icon, Screen } from '@/components/ui';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';

/** 1. Welcome screen */
export default function WelcomeScreen() {
  const { data, t, actions, profile } = useApp();

  if (data.onboarded) return <Redirect href="/today" />;

  const hasDraft = !!data.family;

  return (
    <Screen
      scroll={false}
      contentStyle={styles.content}
      footer={
        <FadeIn index={4} style={{ gap: spacing.sm }}>
          <Button
            label={t('welcome.start')}
            icon="arrowRight"
            onPress={() => {
              if (!hasDraft) actions.startOnboarding();
              router.push('/onboarding');
            }}
          />
          <Button
            label={t('welcome.demo')}
            variant="ghost"
            onPress={() => {
              actions.loadDemo();
              router.replace('/today');
            }}
          />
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
          <Pressable
            style={styles.privacy}
            accessibilityRole="link"
            accessibilityLabel={`${t('welcome.privacy')} ${t('settings.privacyStatement')}`}
            onPress={() => router.push({ pathname: '/legal', params: { doc: 'privacy' } })}
            hitSlop={8}
          >
            <Icon name="lock" size={14} color={colors.inkMuted} />
            <AppText variant="caption" color={colors.inkMuted}>
              {t('welcome.privacy')}{' '}
              <AppText variant="caption" color={colors.inkSoft} style={{ textDecorationLine: 'underline' }}>
                {t('settings.privacyStatement')}
              </AppText>
            </AppText>
          </Pressable>
        </FadeIn>
      }
    >
      <View style={styles.hero}>
        <FadeIn index={0}>
          <LogoMark size={120} />
          <SparkleCluster scale={0.8} style={styles.sparkles} />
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
  sparkles: { position: 'absolute', right: -44, top: -18 },
  privacy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginTop: spacing.xs },
});
