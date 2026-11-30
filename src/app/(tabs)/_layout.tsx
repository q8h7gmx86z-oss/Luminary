import { Tabs } from 'expo-router/js-tabs';
import React from 'react';

import { useTheme } from '@/lib/theme';

/**
 * The five sections. Navigation is the top bar every page draws (logo, then a row of tabs),
 * so the navigator itself shows no header and no bottom bar. See components/chrome.tsx.
 */
export default function TabsLayout() {
  const t = useTheme();
  return (
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: t.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Today' }} />
      <Tabs.Screen name="train" options={{ title: 'Train' }} />
      <Tabs.Screen name="progress" options={{ title: 'Progress' }} />
      <Tabs.Screen name="discover" options={{ title: 'Discover' }} />
      <Tabs.Screen name="you" options={{ title: 'You' }} />
    </Tabs>
  );
}
