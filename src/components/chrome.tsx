import { router, useSegments } from 'expo-router';
import React, { useId } from 'react';
import { Image, Pressable, PressableStateCallbackType, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

import { fonts, type, useTheme } from '@/lib/theme';

/*
 * The page chrome shared by every screen: the glow behind the page, the top bar (logo, tabs,
 * hairline), the page heading on inner screens, and the footer.
 */

const LOGO = require('../../assets/logo/luminary-logo-512.png');
/** The logo's display width, on web and phone. Never changed per screen. */
export const LOGO_WIDTH = 170;

export type TabGroup = 'today' | 'train' | 'progress' | 'discover' | 'you';

export const TABS: { group: TabGroup; label: string; href: string }[] = [
  { group: 'today', label: 'Today', href: '/' },
  { group: 'train', label: 'Train', href: '/train' },
  { group: 'progress', label: 'Progress', href: '/progress' },
  { group: 'discover', label: 'Discover', href: '/discover' },
  { group: 'you', label: 'You', href: '/you' },
];

/** Inner screens: which tab stays lit, and the page title. */
const ROUTES: Record<string, { group: TabGroup; title: string }> = {
  settings: { group: 'you', title: 'Settings and privacy' },
  preferences: { group: 'you', title: 'Training preferences' },
  backup: { group: 'you', title: 'Backup and move' },
  focus: { group: 'today', title: 'Focus' },
  habits: { group: 'today', title: 'Daily brain habits' },
  help: { group: 'today', title: 'Support services' },
  plus: { group: 'you', title: 'Luminary Plus' },
  mood: { group: 'today', title: 'Mood check-in' },
  sleep: { group: 'today', title: 'Sleep' },
  movement: { group: 'you', title: 'Movement' },
  aura: { group: 'today', title: 'Aura' },
  welcome: { group: 'today', title: '' },
  championships: { group: 'train', title: 'The Neural Championships' },
  play: { group: 'train', title: '' },
  workout: { group: 'train', title: '' },
  iq: { group: 'train', title: 'Reasoning Assessment' },
  stats: { group: 'progress', title: 'Game details' },
  benchmark: { group: 'progress', title: 'Benchmark' },
  lab: { group: 'you', title: 'Personal Lab' },
  dump: { group: 'today', title: 'Brain dump' },
  rafi: { group: 'discover', title: 'The Rafi Programme' },
  article: { group: 'discover', title: 'Learn' },
  research: { group: 'discover', title: 'The evidence' },
  courses: { group: 'discover', title: 'Memory courses' },
  recall: { group: 'discover', title: 'Recall deck' },
  programmes: { group: 'discover', title: 'Programmes' },
};

const SPECIFIC_TITLES: Record<string, string> = {
  'courses/palace-practice': 'Memory Palace practice',
  'courses/[id]': 'Course',
  'championships/season': 'Season',
  'championships/settings': 'Settings',
  'championships/[event]': 'Event',
};

/** Where the person is: the tab group that stays lit, whether this is a tab's own page, and a default title. */
export function useRouteInfo(): { group: TabGroup; isTabRoot: boolean; title: string } {
  const segments = useSegments() as string[];
  if (segments[0] === '(tabs)') {
    const tab = (segments[1] ?? 'index') as string;
    const group = (tab === 'index' ? 'today' : tab) as TabGroup;
    return { group, isTabRoot: true, title: '' };
  }
  const head = segments[0] ?? '';
  const info = ROUTES[head] ?? { group: 'today' as TabGroup, title: '' };
  const title = SPECIFIC_TITLES[segments.slice(0, 2).join('/')] ?? info.title;
  return { group: info.group, isTabRoot: false, title };
}

type HoverState = PressableStateCallbackType & { hovered?: boolean };

/** The fixed, full-screen glow behind the page: navy light falling from the top centre. */
export function Backdrop() {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const id = `g${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: t.background }]} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={width} height={height}>
        <Defs>
          {/* Ellipse at 50% 0%, glow at the centre fading to the page colour by 65%. */}
          <RadialGradient id={id} cx="50%" cy="0%" rx="65%" ry="65%" fx="50%" fy="0%" gradientUnits="objectBoundingBox">
            <Stop offset="0" stopColor={t.glow} stopOpacity={1} />
            <Stop offset="1" stopColor={t.background} stopOpacity={1} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={width} height={height} fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Luminary's own logo. It is the home button. Never recoloured, cropped or redrawn. */
export function HomeLogo({ size = LOGO_WIDTH }: { size?: number }) {
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel="Luminary, home"
      onPress={() => router.navigate('/')}
      style={({ pressed }) => ({ alignSelf: size === LOGO_WIDTH ? 'center' : 'auto', opacity: pressed ? 0.85 : 1 })}
    >
      <Image source={LOGO} style={{ width: size, height: size, borderRadius: size === LOGO_WIDTH ? 0 : 6 }} accessibilityIgnoresInvertColors />
    </Pressable>
  );
}

/** The logo size in the corner of inner pages. */
export const CORNER_LOGO = 44;

function TabRow({ group, tight, tiny }: { group: TabGroup; tight: boolean; tiny?: boolean }) {
  const t = useTheme();
  return (
    <View accessibilityRole="tablist" style={[styles.tabs, { maxWidth: 520 }]}>
      {TABS.map((tab) => {
        const on = tab.group === group;
        return (
          <Pressable
            key={tab.group}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            onPress={() => router.navigate(tab.href as never)}
            hitSlop={6}
            style={{ paddingHorizontal: tiny ? 3 : tight ? 5 : 12, paddingVertical: 10 }}
          >
            {(s) => {
              const hovered = (s as HoverState).hovered;
              return (
                <View style={{ alignItems: 'center' }}>
                  <Text
                    numberOfLines={1}
                    style={[type.tab, tight ? { letterSpacing: tiny ? 0.6 : 1.1, fontSize: tiny ? 10 : 11 } : null, { color: on ? t.gold : hovered ? t.textSoft : t.textMuted }]}
                  >
                    {tab.label}
                  </Text>
                  <View style={{ height: 1, alignSelf: 'stretch', marginTop: 5, backgroundColor: on ? t.gold : 'transparent' }} />
                </View>
              );
            }}
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * The top bar. On the five tab pages: the logo, centred, then a row of tabs. On inner pages the
 * logo sits small in the corner beside the tabs, so the page starts higher up. A gold hairline under both.
 */
export function TopBar({ group, compact }: { group: TabGroup; compact?: boolean }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const tight = width <= 420;
  if (compact) {
    // Logo and tabs share one row, so the tabs tighten up sooner than on the tab pages.
    const snug = width <= 600;
    const tiny = width <= 360;
    return (
      <View style={{ width: '100%' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: snug ? 2 : 12 }}>
          <HomeLogo size={tiny ? 32 : snug ? 38 : CORNER_LOGO} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <TabRow group={group} tight={snug} tiny={tiny} />
          </View>
        </View>
        <View style={{ height: 1, alignSelf: 'stretch', backgroundColor: t.divider, marginTop: 6 }} />
      </View>
    );
  }
  return (
    <View style={{ alignItems: 'center', width: '100%' }}>
      <HomeLogo />
      <TabRow group={group} tight={tight} />
      <View style={{ height: 1, alignSelf: 'stretch', backgroundColor: t.divider }} />
    </View>
  );
}

/** Small glyphs that frame titles and mark sections. */
export const GLYPH = { star: '✦', moon: '☾', ring: '○', triangle: '△', therefore: '∴' };

/** ✦ PAGE TITLE ✦ */
export function PageTitle({ children }: { children: string }) {
  const t = useTheme();
  const { width } = useWindowDimensions();
  return (
    <Text accessibilityRole="header" style={[type.pageTitle, { color: t.gold }, width <= 560 ? { letterSpacing: 4.5 } : null]}>
      {`${GLYPH.star}  ${children}  ${GLYPH.star}`}
    </Text>
  );
}

/** Inner screens: a quiet back link, then the page title. */
export function PageHeading({ title, group }: { title: string; group: TabGroup }) {
  const t = useTheme();
  const back = () => {
    if (router.canGoBack()) router.back();
    else router.navigate((TABS.find((x) => x.group === group)?.href ?? '/') as never);
  };
  return (
    <View style={{ gap: 14, width: '100%' }}>
      <Pressable accessibilityRole="link" accessibilityLabel="Back" onPress={back} hitSlop={10} style={{ alignSelf: 'flex-start' }}>
        {(s) => (
          <Text style={[type.link, { textDecorationLine: 'none', color: (s as HoverState).hovered ? t.gold : t.silver }]}>‹  Back</Text>
        )}
      </Pressable>
      {title ? <PageTitle>{title}</PageTitle> : null}
    </View>
  );
}

/** Hairline, then the app name and its line. */
export function Footer() {
  const t = useTheme();
  return (
    <View style={{ width: '100%', marginTop: 24, borderTopWidth: 1, borderTopColor: t.dividerFaint, paddingTop: 18, alignItems: 'center', gap: 8 }}>
      <Pressable accessibilityRole="link" onPress={() => router.navigate('/')} hitSlop={6}>
        <Text style={[styles.footer, { color: t.gold }]}>LUMINARY</Text>
      </Pressable>
      <Text style={[styles.footer, { color: t.textMuted }]}>Brighter minds. Healthier lives.</Text>
      <View style={{ flexDirection: 'row', gap: 18, marginTop: 4 }}>
        <Pressable accessibilityRole="link" onPress={() => router.push('/settings')} hitSlop={6}>
          <Text style={[styles.footer, { color: t.silver, textDecorationLine: 'underline' }]}>Settings and privacy</Text>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => router.push('/research')} hitSlop={6}>
          <Text style={[styles.footer, { color: t.silver, textDecorationLine: 'underline' }]}>The evidence</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'nowrap', marginTop: 2 },
  footer: { fontFamily: fonts.body, fontSize: 11.7, letterSpacing: 1.2 },
});
