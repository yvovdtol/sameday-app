import { Fraunces_400Regular_Italic } from '@expo-google-fonts/fraunces/400Regular_Italic';
import { Fraunces_500Medium } from '@expo-google-fonts/fraunces/500Medium';
import { Fraunces_600SemiBold } from '@expo-google-fonts/fraunces/600SemiBold';
import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { ErrorToast } from '@/components/ErrorToast';
import { AppProvider, useApp } from '@/state/AppProvider';
import { colors } from '@/theme/tokens';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Fraunces_400Regular_Italic,
    Fraunces_500Medium,
    Fraunces_600SemiBold,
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
  const { ready } = useApp();
  const appReady = ready && fontsReady;

  useEffect(() => {
    if (appReady) SplashScreen.hideAsync().catch(() => undefined);
  }, [appReady]);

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
      <Stack.Screen name="highlights" options={{ presentation: 'modal' }} />
      <Stack.Screen name="memory-edit" options={{ presentation: 'modal' }} />
      <Stack.Screen name="special-days" options={{ presentation: 'modal' }} />
      <Stack.Screen name="legal" options={{ presentation: 'modal' }} />
      <Stack.Screen name="licenses" options={{ presentation: 'modal' }} />
      <Stack.Screen name="delete-data" options={{ presentation: 'modal' }} />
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
