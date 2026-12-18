import { router } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  HostInstance,
  ScrollViewInstance,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  PressableStateCallbackType,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  TextStyle,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { column, marginContents } from '@/lib/pagelayout';
import { fonts, motion, radii, space, type, useTheme, widths } from '@/lib/theme';

import { Backdrop, Footer, PageHeading, TopBar, useRouteInfo } from './chrome';
import { ContentsChips, FloatingContents, MarginContents, PageContentsProvider } from './contents';
import { ColumnContext } from './lobby';
import { Icon } from './Icon';
import { useReducedMotion } from './motion';

type HoverState = PressableStateCallbackType & { hovered?: boolean };

/** Content fades in and rises 10px. Appears at once under reduced motion. */
export function FadeIn({ children, delay = 0, style }: { children: React.ReactNode; delay?: number; style?: ViewStyle }) {
  const reduced = useReducedMotion();
  const v = useRef(new Animated.Value(reduced ? 1 : 0)).current;
  useEffect(() => {
    if (reduced) {
      v.setValue(1);
      return;
    }
    Animated.timing(v, { toValue: 1, duration: motion.enterMs, delay, easing: Easing.out(Easing.ease), useNativeDriver: false }).start();
  }, [reduced, delay, v]);
  return (
    <Animated.View style={[style, { opacity: v, transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [motion.rise, 0] }) }] }]}>
      {children}
    </Animated.View>
  );
}

/**
 * Every page: the glow behind it, the top bar (logo and tabs), a back link and title on inner
 * pages, one centred column, and the footer.
 */
export function Screen({
  children,
  title,
  width = 'column',
  chrome = true,
  contents = 'auto',
}: {
  children: React.ReactNode;
  /** Overrides the page title for inner screens. */
  title?: string;
  /** 'lobby' for pages of doors and rows, which may widen to about 1000pt on iPad and desktop. */
  width?: keyof typeof widths;
  /** False for screens that stand alone, such as onboarding. */
  chrome?: boolean;
  /** 'auto' puts the "On this page" chips under the page title; 'manual' when the page places <ContentsChips /> itself. */
  contents?: 'auto' | 'manual';
}) {
  const insets = useSafeAreaInsets();
  const route = useRouteInfo();
  const win = useWindowDimensions();
  const scrollRef = useRef<ScrollViewInstance | null>(null);
  const viewportRef = useRef<HostInstance | null>(null);
  const scrollY = useRef(0);
  const [pastFirstScreen, setPastFirstScreen] = useState(false);
  const col = column(win.width, widths[width], space.gutter);
  const margin = marginContents(win.width, widths[width]);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    scrollY.current = e.nativeEvent.contentOffset.y;
    const past = scrollY.current > win.height;
    if (past !== pastFirstScreen) setPastFirstScreen(past);
  };
  return (
    <View ref={viewportRef} style={{ flex: 1 }}>
      <Backdrop />
      <PageContentsProvider scrollRef={scrollRef} viewportRef={viewportRef} scrollY={scrollY} inMargin={Boolean(margin)}>
        <ColumnContext.Provider value={col}>
          <ScrollView
            ref={scrollRef}
            onScroll={onScroll}
            scrollEventThrottle={32}
            style={{ backgroundColor: 'transparent' }}
            contentContainerStyle={[styles.screen, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 32 }]}
            keyboardShouldPersistTaps="handled"
          >
            {chrome ? (
              <View style={{ width: '100%', maxWidth: widths.column }}>
                <TopBar group={route.group} compact={!route.isTabRoot} />
              </View>
            ) : null}
            <FadeIn style={{ width: '100%', maxWidth: widths[width], gap: space.xl, marginTop: chrome ? (route.isTabRoot ? 26 : 18) : 0 }}>
              {chrome && !route.isTabRoot ? <PageHeading title={title ?? route.title} group={route.group} /> : null}
              {contents === 'auto' ? <ContentsChips /> : null}
              {children}
            </FadeIn>
            {chrome ? (
              <View style={{ width: '100%', maxWidth: widths.column }}>
                <Footer />
              </View>
            ) : null}
          </ScrollView>
          {margin ? (
            <MarginContents left={margin.left} width={margin.width} top={insets.top + 220} />
          ) : (
            <FloatingContents visible={pastFirstScreen} bottom={insets.bottom + 20} />
          )}
        </ColumnContext.Provider>
      </PageContentsProvider>
    </View>
  );
}

/** A page heading inside the content: serif, ivory, centred. */
export function Title({ children }: { children: React.ReactNode }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="header" style={[type.title, { color: t.text, textAlign: 'center' }]}>
      {children}
    </Text>
  );
}

/** Section header: small gold capitals. Centred inside panels and cards. */
export function Heading({ children, align = 'center' }: { children: React.ReactNode; align?: 'center' | 'left' }) {
  const t = useTheme();
  return (
    <Text accessibilityRole="header" style={[type.sectionHeader, { color: t.gold, textAlign: align }]}>
      {children}
    </Text>
  );
}

/** Motto or eyebrow line. */
export function Eyebrow({ children, color }: { children: React.ReactNode; color?: string }) {
  const t = useTheme();
  return <Text style={[type.eyebrow, { color: color ?? t.gold, textAlign: 'center' }]}>{children}</Text>;
}

export function Body({ children, muted, style }: { children: React.ReactNode; muted?: boolean; style?: TextStyle | object }) {
  const t = useTheme();
  return <Text style={[styles.body, { color: muted ? t.textSoft : t.text }, style]}>{children}</Text>;
}

/** Italic serif in soft ivory: intros, quotations and Aura's lines. */
export function Italic({ children, style }: { children: React.ReactNode; style?: TextStyle }) {
  const t = useTheme();
  return <Text style={[type.italic, { color: t.textSoft }, style]}>{children}</Text>;
}

/** Hints and notes. */
export function Hint({ children, center }: { children: React.ReactNode; center?: boolean }) {
  const t = useTheme();
  return <Text style={[type.caption, { color: t.textMuted, textAlign: center ? 'center' : 'left' }]}>{children}</Text>;
}

/** Card: raised navy, hairline border. */
export function Card({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.surfaceRaised, borderColor: t.hairline }, style]}>{children}</View>;
}

/** Panel: gold-tinted, with a centred section header. */
export function Panel({ title, children, style }: { title?: string; children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View style={[styles.panel, { backgroundColor: t.accentSoft, borderColor: t.accentLine }, style]}>
      {title ? <Heading>{title}</Heading> : null}
      {children}
    </View>
  );
}

/** Info card: small label, big gold value, italic subtitle, muted detail. */
export function InfoCard({ label, value, subtitle, detail, style }: { label: string; value: string; subtitle?: string; detail?: string; style?: ViewStyle }) {
  const t = useTheme();
  return (
    <View style={[styles.card, { backgroundColor: t.surfaceRaised, borderColor: t.hairline, gap: 6 }, style]}>
      <Text style={[type.overline, { color: t.textMuted }]}>{label}</Text>
      <Text style={[type.value, { color: t.gold }]}>{value}</Text>
      {subtitle ? <Text style={[type.italic, { color: t.text, fontSize: 16 }]}>{subtitle}</Text> : null}
      {detail ? <Text style={[type.caption, { color: t.textMuted }]}>{detail}</Text> : null}
    </View>
  );
}

/** Door card into a main section. Centred on wide screens; a horizontal row on narrow ones. */
export function DoorCard({ glyph, name, description, onPress, row }: { glyph: string; name: string; description: string; onPress: () => void; row?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${name}. ${description}`} onPress={onPress} style={{ flex: 1 }}>
      {(s) => {
        const hot = (s as HoverState).hovered || s.pressed;
        return (
          <View
            style={[
              styles.door,
              row ? styles.doorRow : null,
              {
                backgroundColor: hot ? t.brandHover : t.brandCard,
                borderColor: hot ? t.gold : t.cardLine,
                transform: [{ translateY: hot ? -2 : 0 }],
              },
            ]}
          >
            <View style={row ? { flexDirection: 'row', alignItems: 'center', gap: 12 } : { alignItems: 'center', gap: 10 }}>
              <Text style={{ color: t.gold, fontSize: row ? 22 : 29, fontFamily: fonts.serif }}>{glyph}</Text>
              <Text style={[styles.doorName, { color: t.gold }]}>{name}</Text>
            </View>
            <Text style={[styles.doorText, { color: t.textSoft, textAlign: row ? 'left' : 'center' }]}>{description}</Text>
          </View>
        );
      }}
    </Pressable>
  );
}

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'help';
  disabled?: boolean;
  accessibilityHint?: string;
};

/** Gold outline buttons. Hover and press fill with gold at 10%. */
export function Button({ label, onPress, kind = 'primary', disabled, accessibilityHint }: ButtonProps) {
  const t = useTheme();
  const small = kind === 'secondary';
  const colour = kind === 'help' ? t.rose : t.gold;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      accessibilityHint={accessibilityHint}
      disabled={disabled}
      onPress={onPress}
      style={(s) => [
        small ? styles.buttonSmall : styles.button,
        {
          borderColor: small ? t.accentLine : colour,
          backgroundColor: (s as HoverState).hovered || s.pressed ? t.accentSoft : 'transparent',
          opacity: disabled ? 0.45 : 1,
        },
      ]}
    >
      <Text style={[small ? type.buttonSmall : type.button, { color: colour, textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  );
}

/** Text link button: silver, underlined small capitals. Rose when destructive. */
export function TextLink({ label, onPress, destructive, center }: { label: string; onPress: () => void; destructive?: boolean; center?: boolean }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" onPress={onPress} hitSlop={8} style={{ alignSelf: center ? 'center' : 'flex-start' }}>
      {(s) => (
        <Text style={[type.link, { color: destructive ? t.rose : (s as HoverState).hovered ? t.gold : t.silver }]}>{label}</Text>
      )}
    </Pressable>
  );
}

/** Pill filter chip. Selected: navy fill, gold border and text. */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected }}
      onPress={onPress}
      style={[styles.chip, { borderColor: selected ? t.gold : t.chipLine, backgroundColor: selected ? t.brandSelected : 'transparent' }]}
    >
      <Text style={[type.subtitle, { fontSize: 12, letterSpacing: 1.6, color: selected ? t.gold : t.textSoft }]}>{label}</Text>
    </Pressable>
  );
}

export function Field(props: TextInputProps & { label: string }) {
  const t = useTheme();
  const { label, style, ...rest } = props;
  return (
    <View style={{ gap: 6 }}>
      <Text style={[type.overline, { color: t.textMuted }]}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={t.textMuted}
        style={[styles.input, { color: t.text, borderColor: t.accentLine, backgroundColor: t.surface }, style]}
        {...rest}
      />
    </View>
  );
}

/** A row of 1 to 5 choices, labelled at both ends. */
export function ScalePicker({
  label,
  value,
  onChange,
  low,
  high,
}: {
  label: string;
  value: number | null;
  onChange: (v: 1 | 2 | 3 | 4 | 5) => void;
  low: string;
  high: string;
}) {
  const t = useTheme();
  return (
    <View style={{ gap: space.sm }}>
      <Text style={[type.label, { color: t.text }]}>{label}</Text>
      <View style={styles.scaleRow} accessibilityRole="radiogroup" accessibilityLabel={label}>
        {([1, 2, 3, 4, 5] as const).map((n) => {
          const on = value === n;
          return (
            <Pressable
              key={n}
              accessibilityRole="radio"
              accessibilityState={{ checked: on }}
              accessibilityLabel={`${n} of 5${n === 1 ? `, ${low}` : n === 5 ? `, ${high}` : ''}`}
              onPress={() => onChange(n)}
              style={[styles.scaleDot, { borderColor: on ? t.gold : t.accentLine, backgroundColor: on ? t.brandSelected : t.surface }]}
            >
              <Text style={[type.number, { color: on ? t.gold : t.textSoft }]}>{n}</Text>
            </Pressable>
          );
        })}
      </View>
      <View style={styles.scaleEnds}>
        <Text style={[type.caption, { color: t.textMuted }]}>{low}</Text>
        <Text style={[type.caption, { color: t.textMuted }]}>{high}</Text>
      </View>
    </View>
  );
}

/** Shortcut to Settings. */
export function SettingsButton() {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Settings"
      onPress={() => router.push('/settings')}
      style={({ pressed }) => [styles.iconButton, { borderColor: t.accentLine, opacity: pressed ? 0.8 : 1 }]}
      hitSlop={8}
    >
      <Icon name="sliders" size={16} color={t.gold} strokeWidth={1.6} />
    </Pressable>
  );
}

export function Checkbox({ checked, label, onPress }: { checked: boolean; label: string; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onPress}
      style={styles.checkRow}
    >
      <View style={[styles.box, { borderColor: checked ? t.gold : t.accentLine, backgroundColor: checked ? t.accentSoft : 'transparent' }]}>
        {checked ? <Icon name="check" size={14} color={t.gold} strokeWidth={2.4} /> : null}
      </View>
      <Text style={[styles.body, { color: checked ? t.textMuted : t.text, flex: 1 }]}>{label}</Text>
    </Pressable>
  );
}

/** Small tracked capitals above a heading. */
export function Overline({ children, color }: { children: React.ReactNode; color?: string }) {
  const t = useTheme();
  return <Text style={[type.overline, { color: color ?? t.textMuted }]}>{children}</Text>;
}

/** Premium label: a small gold tag, never a banner. */
export function PremiumTag({ label = 'Plus' }: { label?: string }) {
  const t = useTheme();
  return <Text style={{ color: t.gold, fontFamily: fonts.medium, fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase' }}>{label}</Text>;
}

/** A gold hairline between sections. */
export function Divider() {
  const t = useTheme();
  return <View style={{ height: 1, backgroundColor: t.divider, alignSelf: 'stretch' }} />;
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: space.gutter, alignItems: 'center', flexGrow: 1 },
  body: type.body,
  card: { borderWidth: 1, borderRadius: radii.card, paddingVertical: 20, paddingHorizontal: 20, gap: space.md },
  panel: { borderWidth: 1, borderRadius: radii.panel, paddingVertical: 22, paddingHorizontal: 24, gap: space.md },
  door: { borderWidth: 1, borderRadius: radii.card, paddingVertical: 22, paddingHorizontal: 16, gap: 8, height: '100%' },
  doorRow: { paddingVertical: 16, paddingHorizontal: 18, gap: 6 },
  doorName: { fontFamily: fonts.medium, fontSize: 14, letterSpacing: 3.1, textTransform: 'uppercase' },
  doorText: { fontFamily: fonts.serifItalic, fontSize: 16, lineHeight: 22 },
  button: { minHeight: 50, borderRadius: radii.button, borderWidth: 1, paddingHorizontal: 28, paddingVertical: 13, alignItems: 'center', justifyContent: 'center' },
  buttonSmall: { minHeight: 40, borderRadius: radii.button, borderWidth: 1, paddingHorizontal: 22, paddingVertical: 8, alignItems: 'center', justifyContent: 'center' },
  chip: { borderWidth: 1, borderRadius: radii.chip, paddingHorizontal: 14, paddingVertical: 7, minHeight: 34, justifyContent: 'center' },
  input: { borderWidth: 1, borderRadius: radii.input, paddingHorizontal: 13, paddingVertical: 11, fontSize: 16, fontFamily: fonts.body, minHeight: 46 },
  scaleRow: { flexDirection: 'row', justifyContent: 'space-between', gap: space.sm },
  scaleDot: { flex: 1, minHeight: 48, borderRadius: radii.input, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  scaleEnds: { flexDirection: 'row', justifyContent: 'space-between' },
  iconButton: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  checkRow: { flexDirection: 'row', alignItems: 'center', gap: space.md, minHeight: 44 },
  box: { width: 22, height: 22, borderRadius: 4, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
});
