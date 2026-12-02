import React from 'react';
import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
// One import per weight so only the six files in use are bundled, not the whole family.
import { BeVietnamPro_400Regular } from '@expo-google-fonts/be-vietnam-pro/400Regular';
import { BeVietnamPro_500Medium } from '@expo-google-fonts/be-vietnam-pro/500Medium';
import { BeVietnamPro_600SemiBold } from '@expo-google-fonts/be-vietnam-pro/600SemiBold';
import { BeVietnamPro_700Bold } from '@expo-google-fonts/be-vietnam-pro/700Bold';
import { Phudu_700Bold } from '@expo-google-fonts/phudu/700Bold';
import { Phudu_800ExtraBold } from '@expo-google-fonts/phudu/800ExtraBold';
import { ThemeProvider, useTheme } from '../src/theme';
import { lockPortrait } from '../src/lib/orientation';
import { purgeLegacyCredentials } from '../src/lib/rememberedLogin';
import { AuthModal } from '../src/components/auth/AuthModal';
import { SignInRequiredScreen } from '../src/components/auth/SignInRequiredScreen';
import { useSessionStore } from '../src/store';
import { GenreOnboardingGate } from '../src/components/auth/GenreOnboardingGate';
import { AppDialog } from '../src/components/common/AppDialog';
import { CheckInModal } from '../src/components/wallet/CheckInModal';
import { TopUpModal } from '../src/components/wallet/TopUpModal';
import { RewardSpinModal } from '../src/components/wallet/RewardSpinModal';
import { ChatModal } from '../src/components/chat/ChatModal';
import { FloatingAiButton } from '../src/components/chat/FloatingAiButton';
import { AppErrorScreen } from '../src/components/common/AppErrorScreen';
import { installGlobalErrorHandler } from '../src/lib/globalErrorHandler';
import { NotificationRealtimeProvider } from '../src/components/notifications/NotificationRealtimeProvider';

/** A screen that throws while drawing shows a retry screen instead of closing the whole app. */
export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <AppErrorScreen retry={retry} />;
}

// Errors outside drawing (handlers, timers, sockets) are logged instead of closing a release build.
installGlobalErrorHandler();

// Text would flash in the system font otherwise.
void SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** True once the persisted session flag has been read back from storage. */
function useSessionHydrated() {
  return React.useSyncExternalStore(
    (onChange) => useSessionStore.persist.onFinishHydration(onChange),
    () => useSessionStore.persist.hasHydrated(),
    // The web export (EAS Update) renders each route on the server, where nothing is hydrated yet.
    () => false,
  );
}

function RootLayoutContent() {
  const { isDark, colors } = useTheme();

  // app.json allows every orientation so fullscreen video can rotate; everything else stays portrait.
  React.useEffect(() => {
    void lockPortrait();
  }, []);

  // Sign-in is required everywhere (2026-12-01): until the saved session is read back nothing is drawn, then a
  // signed-out viewer only sees the sign-in screen.
  const isAuthenticated = useSessionStore((s) => s.isAuthenticated);
  const hydrated = useSessionHydrated();
  if (!hydrated) return null;
  if (!isAuthenticated) {
    return (
      <>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <SignInRequiredScreen />
        <AuthModal />
        <AppDialog />
      </>
    );
  }

  return (
    <NotificationRealtimeProvider>
      <>
      {/* Android draws edge to edge, so the status bar shows the screen behind it instead of its own color. */}
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="movie/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="notifications" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="search" options={{ headerShown: false, animation: 'fade' }} />
        <Stack.Screen name="wallet" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="vip" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="settings" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="watch/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="saved" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="devices" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="top-ups" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="account" options={{ headerShown: false, animation: 'slide_from_right' }} />
        <Stack.Screen name="friends" options={{ headerShown: false, animation: 'slide_from_right' }} />
        {/* The genre picker after signing up cannot be swiped away: at least one genre is needed (Home rules). */}
        <Stack.Screen name="genres" options={{ headerShown: false, gestureEnabled: false, animation: 'fade' }} />
      </Stack>

      <AuthModal />
      <GenreOnboardingGate />
      <CheckInModal />
      <TopUpModal />
      <RewardSpinModal />
      <ChatModal />
      <FloatingAiButton />
      {/* Last, so a dialog opened from a sheet shows above it. */}
      <AppDialog />
      </>
    </NotificationRealtimeProvider>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    BeVietnamPro_400Regular,
    BeVietnamPro_500Medium,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
    Phudu_700Bold,
    Phudu_800ExtraBold,
  });
  const ready = fontsLoaded || Boolean(fontError);

  // Older versions kept the password on the device; it must not outlive the update.
  React.useEffect(() => {
    void purgeLegacyCredentials();
  }, []);

  React.useEffect(() => {
    if (ready) void SplashScreen.hideAsync().catch(() => undefined);
  }, [ready]);

  // A font that fails to load falls back to the system face rather than blocking the app.
  if (!ready) return null;

  return (
    <SafeAreaProvider>
      <ThemeProvider initialTheme="dark">
        <RootLayoutContent />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
