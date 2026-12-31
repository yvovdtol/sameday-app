import { Lora_400Regular_Italic } from '@expo-google-fonts/lora/400Regular_Italic';
import { Lora_500Medium } from '@expo-google-fonts/lora/500Medium';
import { Lora_600SemiBold } from '@expo-google-fonts/lora/600SemiBold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorToast } from '@/components/ErrorToast';
import { listenForReminderTaps } from '@/services/reminders';
import { AppProvider, useApp } from '@/state/AppProvider';
import { colors } from '@/theme/tokens';

// Shown instead of a white screen when a screen fails.
export { CrashScreen as ErrorBoundary } from '@/components/CrashScreen';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Lora_400Regular_Italic,
    Lora_500Medium,
    Lora_600SemiBold,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <RootStack fontsReady={fontsLoaded || !!fontError} />
      </AppProvider>
    </SafeAreaProvider>
  );
}

function RootStack({ fontsReady }: { fontsReady: boolean }) {
  const { ready, data } = useApp();
  const appReady = ready && fontsReady;
  const onboarded = data.onboarded;

  useEffect(() => {
    if (appReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [appReady]);

  // A tap on the daily reminder opens today's question.
  useEffect(() => {
    if (!appReady || !onboarded) return;
    return listenForReminderTaps((url) => router.navigate(url as '/today'));
  }, [appReady, onboarded]);

  if (!appReady) return null;

  return (
    <>
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        // Calm, quiet transitions: plain fades, never fast slides or zooms.
        animation: 'fade',
        animationDuration: 350,
      }}
    >
      <Stack.Screen name="index" options={{ animation: 'fade' }} />
      <Stack.Screen name="onboarding" />
      <Stack.Screen name="(tabs)" options={{ animation: 'fade' }} />
      <Stack.Screen name="answer" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
      <Stack.Screen name="compare" options={{ animation: 'fade' }} />
      <Stack.Screen name="flashback" options={{ presentation: 'fullScreenModal', animation: 'fade' }} />
      <Stack.Screen name="highlights" options={{ presentation: 'modal' }} />
      <Stack.Screen name="memory-edit" options={{ presentation: 'modal' }} />
      <Stack.Screen name="special-days" options={{ presentation: 'modal' }} />
      <Stack.Screen name="legal" options={{ presentation: 'modal' }} />
      <Stack.Screen name="licenses" options={{ presentation: 'modal' }} />
      <Stack.Screen name="delete-data" options={{ presentation: 'modal' }} />
      <Stack.Screen name="subscribe" options={{ presentation: 'modal' }} />
      <Stack.Screen name="backup" options={{ presentation: 'modal' }} />
      <Stack.Screen name="restore" options={{ presentation: 'modal' }} />
      <Stack.Screen name="account" options={{ presentation: 'modal' }} />
      <Stack.Screen name="member" options={{ presentation: 'modal' }} />
      <Stack.Screen name="country" options={{ presentation: 'modal' }} />
    </Stack>
    <ErrorToast />
    </>
  );
}
