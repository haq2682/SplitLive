import { JetBrainsMono_400Regular, JetBrainsMono_500Medium } from '@expo-google-fonts/jetbrains-mono';
import { Onest_400Regular, Onest_500Medium, Onest_600SemiBold } from '@expo-google-fonts/onest';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import type { NativeStackNavigationOptions } from 'expo-router/native-stack';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useReducedMotion } from 'react-native-reanimated';

import { ToastHost } from '@/components/Toast';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';
import '@/global.css';

SplashScreen.preventAutoHideAsync();

// Sheets are native form sheets: they follow the finger, snap to detents and rubber-band
const sheet: NativeStackNavigationOptions = {
  presentation: 'formSheet',
  sheetAllowedDetents: [1],
  sheetGrabberVisible: true,
  sheetCornerRadius: 32,
};

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Onest_400Regular,
    Onest_500Medium,
    Onest_600SemiBold,
    JetBrainsMono_400Regular,
    JetBrainsMono_500Medium,
  });
  const ready = fontsLoaded || !!fontError;
  const reduced = useReducedMotion();

  // Keep the splash up until fonts load; on a font error, carry on with system fonts
  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  if (!ready) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GluestackUIProvider mode="system">
        <StatusBar style="auto" />
        <Stack screenOptions={{ headerShown: false, animation: reduced ? 'fade' : 'default' }}>
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="expense/new" options={sheet} />
          <Stack.Screen name="expense/[id]" options={{ ...sheet, sheetAllowedDetents: [0.75, 1] }} />
          <Stack.Screen name="group/new" options={sheet} />
          <Stack.Screen name="group/[slug]" options={sheet} />
          <Stack.Screen name="account" options={{ ...sheet, sheetAllowedDetents: [0.8, 1] }} />
          <Stack.Screen name="chat-info/friend/[username]" options={{ ...sheet, sheetAllowedDetents: [0.6, 1] }} />
          <Stack.Screen name="chat-info/group/[slug]" options={{ ...sheet, sheetAllowedDetents: [0.6, 1] }} />
        </Stack>
        {/* One banner at a time. Wire `toast` and the handlers to your banner store */}
        <ToastHost toast={null} />
      </GluestackUIProvider>
    </GestureHandlerRootView>
  );
}
