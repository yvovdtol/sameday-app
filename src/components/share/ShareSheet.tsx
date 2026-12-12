import * as Sharing from 'expo-sharing';
import { type ComponentRef, useRef, useState } from 'react';
import { Modal, PixelRatio, Platform, Pressable, Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { File } from 'expo-file-system';
import { captureRef } from 'react-native-view-shot';
import { displayLink, LINKS } from '@/config/links';
import { QUESTIONS_BY_ID } from '@/content/questions';
import { questionText } from '@/domain/questionEngine';
import { shareMessage } from '@/domain/share';
import { useApp } from '@/state/AppProvider';
import { colors, radii, spacing } from '@/theme/tokens';
import { AppText } from '../ui/AppText';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { CARD_HEIGHT, CARD_WIDTH, ShareCard } from './ShareCard';

/**
 * Share a question, as text or as a 9:16 card, through the phone's own share
 * menu. Only the question is shared (in its general wording, not the
 * version for young children), with an invitation to SameDay and – once the
 * app is published – the download link from config/links.ts.
 */
export function ShareSheet({ questionId, onClose }: { questionId: string | null; onClose: () => void }) {
  const { t, locale } = useApp();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const cardRef = useRef<ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  const question = questionId ? QUESTIONS_BY_ID[questionId] : undefined;
  const text = question ? questionText(question, locale) : '';
  const message = shareMessage(
    text,
    { intro: t('share.intro'), invite: t('share.invite'), inviteLink: t('share.inviteLink'), slogan: t('common.slogan') },
    LINKS.download,
  );
  // The preview shrinks on small screens; the captured image is always 1080×1920.
  const scale = Math.max(0.36, Math.min(0.56, (height - 380) / CARD_HEIGHT));
  const cardSupported = Platform.OS !== 'web';

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setFailed(false);
    try {
      await fn();
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  const shareText = () => run(() => Share.share({ message }));

  const shareCard = () =>
    run(async () => {
      const ratio = PixelRatio.get();
      const uri = await captureRef(cardRef, {
        format: 'png',
        result: 'tmpfile',
        width: 1080 / ratio,
        height: 1920 / ratio,
      });
      if (Platform.OS === 'ios') {
        // iOS can send the image together with the message (and link).
        await Share.share({ url: uri, message });
      } else {
        if (!(await Sharing.isAvailableAsync())) throw new Error('sharing unavailable');
        await Sharing.shareAsync(uri, { mimeType: 'image/png', dialogTitle: t('share.title') });
      }
      // The image only shows the question, but it need not stay in the cache.
      try {
        new File(uri).delete();
      } catch {
        // Already gone, or the OS clears the cache in time.
      }
    });

  return (
    <Modal visible={!!question} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <Pressable style={styles.backdrop} onPress={onClose} accessibilityLabel={t('common.close')} />
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.md }]}>
        <View style={styles.header}>
          <AppText variant="heading">{t('share.title')}</AppText>
          <Pressable onPress={onClose} hitSlop={10} accessibilityRole="button" accessibilityLabel={t('common.close')}>
            <Icon name="close" size={20} color={colors.inkMuted} />
          </Pressable>
        </View>

        <View style={[styles.preview, { width: CARD_WIDTH * scale, height: CARD_HEIGHT * scale }]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={{ transform: [{ scale }], transformOrigin: 'top left' }}>
            {question ? (
              <ShareCard
                ref={cardRef}
                texts={{
                  label: t('share.cardLabel'),
                  question: text,
                  slogan: t('common.slogan'),
                  invite: t('share.cardInvite'),
                  link: displayLink(LINKS.download),
                }}
              />
            ) : null}
          </View>
        </View>

        <View style={styles.privacy}>
          <Icon name="lock" size={15} color={colors.sage} />
          <AppText variant="caption" color={colors.inkMuted} style={{ flex: 1 }}>
            {t('share.privacy')}
          </AppText>
        </View>

        {cardSupported ? <Button label={t('share.asCard')} icon="photo" onPress={shareCard} disabled={busy} /> : null}
        <Button label={t('share.asText')} icon="chat" variant={cardSupported ? 'secondary' : 'primary'} onPress={shareText} disabled={busy} />
        {failed ? (
          <AppText variant="caption" color={colors.danger} align="center" accessibilityRole="alert">
            {t('share.failed')}
          </AppText>
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: 'rgba(43, 36, 30, 0.35)' },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  preview: {
    alignSelf: 'center',
    borderRadius: radii.lg,
    overflow: 'hidden',
    marginVertical: spacing.xs,
    borderWidth: 1,
    borderColor: colors.line,
  },
  privacy: { flexDirection: 'row', gap: spacing.xs, alignItems: 'flex-start', marginBottom: spacing.xs },
});
