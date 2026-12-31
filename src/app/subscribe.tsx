import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { FadeIn } from '@/components/FadeIn';
import { AppText, Button, Card, Icon, IconButton, Screen } from '@/components/ui';
import { COMMERCE } from '@/config/commerce';
import { loadOffer, openManageSubscription, purchaseSubscription, redeemCode, watchPurchases, type SubscriptionOfferInfo } from '@/services/store/subscription';
import { useApp } from '@/state/AppProvider';
import { colors, spacing } from '@/theme/tokens';
import { formatDate, todayISO, toISODate } from '@/utils/date';
import { goBack } from '@/utils/navigation';

type Notice = { text: string; tone: 'ok' | 'warn' } | null;

/**
 * The subscription screen (docs/PROJECTBESLUITEN.md V4–V6). Before any
 * purchase it shows what is included, the price and period, the store's free
 * trial, automatic renewal, how to cancel, and links to the terms and privacy
 * statement (App Store guideline 3.1.2). Payment only happens after the parent
 * confirms in the store's own payment sheet. "Restore purchases" is always here.
 */
export default function SubscribeScreen() {
  const { t, access, actions, data, dateLocale } = useApp();
  const store = process.env.EXPO_OS === 'android' ? 'Google Play' : 'App Store';
  const [offer, setOffer] = useState<SubscriptionOfferInfo | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const subscribed = access.kind === 'subscribed';

  // Became a subscriber on this screen: lead straight on to tonight's question.
  const [wasSubscribed] = useState(subscribed);
  const fresh = subscribed && !wasSubscribed;
  const answeredToday = data.entries.some((e) => e.date === todayISO());

  // The price comes from the store only; a few more tries when it does not answer at once.
  useEffect(() => {
    if (!COMMERCE.enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let alive = true;
    const load = async (waits: readonly number[]) => {
      const o = await loadOffer();
      if (!alive) return;
      if (o) setOffer(o);
      else if (waits.length) timer = setTimeout(() => void load(waits.slice(1)), waits[0]);
    };
    void load([2000, 5000, 15000]);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, []);

  // A code redeemed in the store's own screen is confirmed here, also when it arrives a moment later.
  const { refreshSubscription } = actions;
  useEffect(
    () =>
      COMMERCE.enabled
        ? watchPurchases(() => {
            void refreshSubscription();
            setNotice({ text: t('subscribe.success'), tone: 'ok' });
          })
        : undefined,
    [refreshSubscription, t],
  );

  const redeem = async () => {
    setBusy(true);
    setNotice(null);
    try {
      const confirmed = await redeemCode();
      await refreshSubscription();
      if (confirmed) setNotice({ text: t('subscribe.success'), tone: 'ok' });
    } catch {
      setNotice({ text: t('subscribe.unavailable', { store }), tone: 'warn' });
    }
    setBusy(false);
  };

  const price = offer?.displayPrice;
  const days = COMMERCE.storeTrialDays;
  const trial = offer?.trialAvailable ?? true;

  const buy = async () => {
    setBusy(true);
    setNotice(null);
    const current = offer ?? (await loadOffer());
    if (current) setOffer(current);
    const outcome = await purchaseSubscription(current);
    if (outcome === 'subscribed') {
      await actions.refreshSubscription();
      setNotice({ text: t('subscribe.success'), tone: 'ok' });
    } else if (outcome === 'pending') setNotice({ text: t('subscribe.pending'), tone: 'warn' });
    else if (outcome === 'failed') setNotice({ text: current ? t('subscribe.failed') : t('subscribe.unavailable', { store }), tone: 'warn' });
    setBusy(false);
  };

  const restore = async () => {
    setBusy(true);
    setNotice(null);
    const e = await actions.refreshSubscription(true);
    setNotice(e?.active ? { text: t('subscribe.restored'), tone: 'ok' } : { text: t('subscribe.noneFound'), tone: 'warn' });
    setBusy(false);
  };

  const openLegal = (doc: 'terms' | 'privacy') => router.push({ pathname: '/legal', params: { doc } });

  return (
    <Screen
      padTop={false}
      contentStyle={{ paddingTop: spacing.xl }}
      footer={
        <>
          {fresh ? (
            <Button
              label={answeredToday ? t('common.continue') : t('today.start')}
              onPress={() => (answeredToday ? goBack() : router.replace('/answer'))}
            />
          ) : null}
          {subscribed ? (
            <Button variant={fresh ? 'ghost' : undefined} label={t('subscribe.manage')} onPress={() => void openManageSubscription()} />
          ) : (
            <Button
              label={busy ? t('subscribe.busy') : trial ? t('subscribe.start', { days }) : t('subscribe.subscribe')}
              disabled={busy || !COMMERCE.enabled}
              onPress={() => void buy()}
            />
          )}
          <Button variant="ghost" label={t('subscribe.restore')} disabled={busy || !COMMERCE.enabled} onPress={() => void restore()} />
          {subscribed ? null : <Button variant="ghost" label={t('subscribe.notNow')} onPress={() => goBack()} />}
        </>
      }
    >
      <View style={styles.header}>
        <AppText variant="heading" style={{ flex: 1 }}>
          {subscribed ? t('subscribe.activeTitle') : t('subscribe.title')}
        </AppText>
        <IconButton icon="close" label={t('common.close')} onPress={() => goBack()} />
      </View>

      {subscribed ? (
        <FadeIn index={0} style={{ gap: spacing.sm }}>
          <AppText color={colors.inkSoft}>{t('subscribe.activeBody', { store })}</AppText>
          {access.expiresAt && price ? (
            <AppText color={colors.inkSoft}>
              {t('subscribe.periodEnds', { date: formatDate(toISODate(new Date(access.expiresAt)), dateLocale), price })}
            </AppText>
          ) : null}
        </FadeIn>
      ) : (
        <>
          <FadeIn index={0}>
            <AppText color={colors.inkSoft}>{t('subscribe.intro')}</AppText>
          </FadeIn>
          {/* The price first: on a small phone it must be readable without scrolling. */}
          <FadeIn index={1} style={{ gap: spacing.sm }}>
            <AppText variant="bodyStrong">
              {!price
                ? t('subscribe.priceInStore', { days, store })
                : trial
                  ? t('subscribe.trialPrice', { days, price })
                  : t('subscribe.price', { price })}
            </AppText>
            <AppText variant="caption" color={colors.inkSoft}>
              {t('subscribe.renew', { store })}
            </AppText>
            <Pressable
              onPress={() => void redeem()}
              disabled={busy || !COMMERCE.enabled}
              accessibilityRole="button"
              hitSlop={12}
              style={{ alignSelf: 'flex-start' }}
            >
              <AppText variant="caption" color={colors.inkSoft} style={styles.link}>
                {t('subscribe.redeem')}
              </AppText>
            </Pressable>
          </FadeIn>
          <FadeIn index={2}>
            <Card style={{ gap: spacing.md }}>
              {(['incl1', 'incl2', 'incl3'] as const).map((k) => (
                <View key={k} style={styles.row}>
                  <Icon name="check" size={18} color={colors.sage} strokeWidth={2.4} />
                  <AppText style={{ flex: 1 }}>{t(`subscribe.${k}`)}</AppText>
                </View>
              ))}
            </Card>
          </FadeIn>
        </>
      )}

      {notice ? (
        <AppText color={notice.tone === 'ok' ? colors.sage : colors.terracotta} accessibilityLiveRegion="polite">
          {notice.text}
        </AppText>
      ) : null}

      <FadeIn index={3} style={{ gap: spacing.sm }}>
        <AppText variant="caption" color={colors.inkMuted}>
          {t('subscribe.keep')}
        </AppText>
        <View style={styles.links}>
          <Pressable onPress={() => openLegal('terms')} accessibilityRole="link" hitSlop={8}>
            <AppText variant="caption" color={colors.inkSoft} style={styles.link}>
              {t('subscribe.terms')}
            </AppText>
          </Pressable>
          <Pressable onPress={() => openLegal('privacy')} accessibilityRole="link" hitSlop={8}>
            <AppText variant="caption" color={colors.inkSoft} style={styles.link}>
              {t('subscribe.privacy')}
            </AppText>
          </Pressable>
        </View>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  links: { flexDirection: 'row', gap: spacing.lg },
  link: { textDecorationLine: 'underline' },
});
