import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { Inter_700Bold } from '@expo-google-fonts/inter/700Bold';
import { CormorantGaramond_400Regular } from '@expo-google-fonts/cormorant-garamond/400Regular';
import { CormorantGaramond_400Regular_Italic } from '@expo-google-fonts/cormorant-garamond/400Regular_Italic';
import { CormorantGaramond_500Medium } from '@expo-google-fonts/cormorant-garamond/500Medium';
import { CormorantGaramond_500Medium_Italic } from '@expo-google-fonts/cormorant-garamond/500Medium_Italic';
import { CormorantGaramond_600SemiBold } from '@expo-google-fonts/cormorant-garamond/600SemiBold';
import { useFonts } from 'expo-font';
import { Redirect, Stack, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { AuraLoading, AuraProvider } from '@/aura/Aura';
import { StoreProvider, useStore } from '@/lib/store';
import { fonts, isWeb, tokens, useTheme } from '@/lib/theme';

// Web: the page colour behind everything, gold text selection, and a dark colour scheme for form controls.
if (isWeb && typeof document !== 'undefined' && !document.getElementById('luminary-base')) {
  const el = document.createElement('style');
  el.id = 'luminary-base';
  el.textContent = `html,body{background:${tokens.background};color-scheme:dark}::selection{background:rgba(229,199,135,0.1)}`;
  document.head.appendChild(el);
}

function Gate() {
  const { state, ready } = useStore();
  const segments = useSegments();
  const t = useTheme();
  // Fonts ship inside the app. If one fails to load, the app falls back to the system font.
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    CormorantGaramond_400Regular,
    CormorantGaramond_400Regular_Italic,
    CormorantGaramond_500Medium,
    CormorantGaramond_500Medium_Italic,
    CormorantGaramond_600SemiBold,
  });

  if (!ready || (!fontsLoaded && !fontError)) {
    return <AuraLoading />;
  }

  // Crisis help must always be reachable, even before onboarding.
  const onPublicRoute = segments[0] === 'welcome' || segments[0] === 'help';
  if (!state.onboarded && !onPublicRoute) return <Redirect href="/welcome" />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: t.bg },
        headerShadowVisible: false,
        headerTintColor: t.gold,
        headerTitleStyle: { fontFamily: fonts.medium, fontSize: 12, color: t.gold },
        headerTitleAlign: 'center',
        contentStyle: { backgroundColor: t.bg },
        // Every page draws its own top bar (logo, tabs, back link and title). See components/chrome.tsx.
        headerShown: false,
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="welcome" options={{ headerShown: false }} />
      <Stack.Screen name="help" options={{ title: 'Support services', presentation: 'modal' }} />
      <Stack.Screen name="settings" options={{ title: 'Settings and privacy' }} />
      <Stack.Screen name="preferences" options={{ title: 'Training preferences' }} />
      <Stack.Screen name="rafi/index" options={{ title: 'The Rafi Programme' }} />
      <Stack.Screen name="rafi/[id]" options={{ title: 'The Rafi Programme' }} />
      <Stack.Screen name="article/[id]" options={{ title: 'Learn' }} />
      <Stack.Screen name="backup" options={{ title: 'Backup and move' }} />
      <Stack.Screen name="aura" options={{ title: 'Aura', headerShown: true }} />
      <Stack.Screen name="stats/[game]" options={{ title: 'Game details' }} />
      <Stack.Screen name="research/index" options={{ title: 'The evidence' }} />
      <Stack.Screen name="research/[id]" options={{ title: 'The evidence' }} />
      <Stack.Screen name="focus" options={{ title: 'Focus' }} />
      <Stack.Screen name="habits" options={{ title: 'Daily brain habits' }} />
      <Stack.Screen name="mood" options={{ title: 'Mood check-in' }} />
      <Stack.Screen name="sleep" options={{ title: 'Sleep' }} />
      <Stack.Screen name="movement" options={{ title: 'Movement' }} />
      <Stack.Screen name="courses/index" options={{ title: 'Memory courses' }} />
      <Stack.Screen name="courses/[id]" options={{ title: 'Course' }} />
      <Stack.Screen name="courses/palace-practice" options={{ title: 'Memory Palace practice' }} />
      <Stack.Screen name="recall" options={{ title: 'Recall deck' }} />
      <Stack.Screen name="dump" options={{ title: 'Brain dump' }} />
      <Stack.Screen name="programmes" options={{ title: 'Programmes' }} />
      <Stack.Screen name="plus" options={{ title: 'Luminary Plus' }} />
      <Stack.Screen name="lab/index" options={{ title: 'Personal Lab' }} />
      <Stack.Screen name="lab/check" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="workout" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="iq" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="play/[game]" options={{ headerShown: false }} />
      <Stack.Screen name="championships/index" options={{ title: '' }} />
      <Stack.Screen name="benchmark/index" options={{ title: 'Benchmark' }} />
      <Stack.Screen name="benchmark/run" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="championships/[event]" options={{ title: 'Event' }} />
      <Stack.Screen name="championships/heats" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="championships/season" options={{ title: 'Season' }} />
      <Stack.Screen name="championships/settings" options={{ title: '' }} />
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <StoreProvider>
      <AuraProvider>
        <StatusBar style="light" />
        <Gate />
      </AuraProvider>
    </StoreProvider>
  );
}
