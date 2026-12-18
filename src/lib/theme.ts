import { Platform, TextStyle } from 'react-native';

import { useOptionalSettings } from './store';

/*
 * Luminary's one theme module. Web and native both read from here, so a change in one place
 * updates every screen. See docs/design-system.md.
 *
 * The design language is shared with Sandra's other apps: understated luxury, champagne gold
 * accents, moon-ivory text, serif reading type, fine hairlines and a soft glow behind the page.
 * Luminary keeps its own identity: a deep navy night (matched to the edge of the logo artwork)
 * in place of plum, so the logo sits in the page without a visible square.
 */

/** Named colour tokens. Dark only. */
export const tokens = {
  /** Page background: deep navy night, the colour at the edge of the logo. */
  background: '#08102E',
  /** Deepest wells. */
  backgroundDeep: '#050A1E',
  /** Cards, menus, raised panels. */
  surfaceRaised: '#111A3C',
  /** Radial glow behind the top of the page: the navy at the top of the logo. */
  glow: '#141B44',
  /** Brand navy, used as translucent fills (door cards, selected chips). */
  brand: '#2A3A80',
  /** Champagne gold: titles, active tabs, buttons, key values. */
  gold: '#E5C787',
  /** Pressed or secondary gold. */
  goldDeep: '#C4A66A',
  /** Lunar silver-blue: links, data, lines, charts. */
  silver: '#A8B8D0',
  /** Moon ivory: body text. */
  text: '#F3EFE8',
  /** Secondary text. */
  textSoft: '#CFC8BC',
  /** Labels, hints, dates. */
  textMuted: '#8F95A6',
  /** Delete, warnings, negative states. */
  rose: '#C07A8C',
  /** Restrained teal, kept for Focus. */
  teal: '#5FB3A6',
  /** Quiet green for correct answers inside games. */
  good: '#7FC7A6',
};

/** rgba() of a #rrggbb token. */
export function alpha(hex: string, a: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

/** Derived values (translucent versions of the tokens). */
export const derived = {
  /** Inputs and inset boxes. */
  surface: 'rgba(255, 255, 255, 0.035)',
  hairline: 'rgba(255, 255, 255, 0.08)',
  /** Panel fill. */
  accentSoft: alpha(tokens.gold, 0.1),
  /** Input and panel borders. */
  accentLine: alpha(tokens.gold, 0.28),
  divider: alpha(tokens.gold, 0.16),
  dividerFaint: alpha(tokens.gold, 0.1),
  cardLine: alpha(tokens.gold, 0.22),
  chipLine: alpha(tokens.gold, 0.25),
  brandCard: alpha(tokens.brand, 0.22),
  brandSelected: alpha(tokens.brand, 0.35),
  brandHover: alpha(tokens.brand, 0.38),
  selection: alpha(tokens.gold, 0.1),
};

// The theme object screens read through useTheme(). The older keys (bg, surface, primary,
// lavender...) are kept and mapped onto the new tokens, so every existing screen inherits them.
const base = {
  ...tokens,
  ...derived,
  bg: tokens.background,
  /** Cards and panels. */
  surface: tokens.surfaceRaised,
  /** Raised surface inside a panel. */
  raised: '#17224A',
  muted: tokens.textMuted,
  border: derived.hairline,
  borderStrong: derived.accentLine,
  /** The accent. Buttons are gold outlines; filled uses put dark navy text on gold. */
  primary: tokens.gold,
  primaryText: tokens.background,
  /** Secondary accent (links, data). */
  lavender: tokens.silver,
  soft: derived.accentSoft,
  goldSoft: derived.accentSoft,
  help: tokens.rose,
  helpSoft: alpha(tokens.rose, 0.12),
  shadow: 'none',
  /** No glows under buttons in this language. */
  primaryGlow: 'none',
};

export type Theme = typeof base;

/** High contrast: brighter secondary text and stronger lines. Same layout. */
const highContrast: Theme = {
  ...base,
  background: '#040919',
  bg: '#040919',
  text: '#FFFFFF',
  textSoft: '#E6E0D6',
  textMuted: '#C9CCD8',
  muted: '#C9CCD8',
  hairline: 'rgba(255, 255, 255, 0.22)',
  border: 'rgba(255, 255, 255, 0.22)',
  accentLine: alpha(tokens.gold, 0.6),
  borderStrong: alpha(tokens.gold, 0.6),
  cardLine: alpha(tokens.gold, 0.5),
  lavender: '#C9D5E8',
  silver: '#C9D5E8',
};

export function useTheme(): Theme {
  return useOptionalSettings()?.contrast === 'high' ? highContrast : base;
}

/** The web root is 112% (about 18px). Native sizes use the same multiple. */
export const REM = 18;
const rem = (n: number) => Math.round(n * REM * 10) / 10;

export const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 34, gutter: 18 };
/** Column widths. */
export const widths = { column: 700, narrow: 460, reading: 640, wide: 980, lobby: 1000 };
/** Corners: 4 buttons, 6 inputs and inset boxes, 8 panels, 10 cards, 999 chips. */
export const radius = 10;
export const radii = { button: 4, input: 6, sm: 6, panel: 8, card: 10, row: 10, chip: 999 };

/** Font family names, as registered in the root layout. */
export const fonts = {
  serif: 'CormorantGaramond_400Regular',
  serifMedium: 'CormorantGaramond_500Medium',
  serifSemibold: 'CormorantGaramond_600SemiBold',
  serifItalic: 'CormorantGaramond_400Regular_Italic',
  serifMediumItalic: 'CormorantGaramond_500Medium_Italic',
  body: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  // Older names, now pointing at the shared language: display type is the serif.
  display: 'CormorantGaramond_600SemiBold',
  displayBold: 'CormorantGaramond_600SemiBold',
  semibold: 'Inter_500Medium',
  bold: 'Inter_600SemiBold',
};

const lining: TextStyle['fontVariant'] = ['lining-nums'];
const tabular: TextStyle['fontVariant'] = ['lining-nums', 'tabular-nums'];

/** The type scale. Nothing else should be needed. */
export const type: Record<string, TextStyle> = {
  /** ✦ PAGE TITLE ✦ */
  pageTitle: { fontFamily: fonts.serifMedium, fontSize: rem(1.1), letterSpacing: rem(1.1) * 0.5, textTransform: 'uppercase', textAlign: 'center', fontVariant: lining },
  /** Motto and eyebrow lines. */
  eyebrow: { fontFamily: fonts.medium, fontSize: rem(0.78), letterSpacing: rem(0.78) * 0.42, textTransform: 'uppercase' },
  subtitle: { fontFamily: fonts.medium, fontSize: rem(0.7), letterSpacing: rem(0.7) * 0.2, textTransform: 'uppercase' },
  /** Section header (centred inside a panel). */
  sectionHeader: { fontFamily: fonts.medium, fontSize: rem(0.65), letterSpacing: rem(0.65) * 0.2, textTransform: 'uppercase' },
  tab: { fontFamily: fonts.medium, fontSize: rem(0.66), letterSpacing: rem(0.66) * 0.2, textTransform: 'uppercase' },
  /** Small capitals for labels. */
  overline: { fontFamily: fonts.medium, fontSize: rem(0.62), letterSpacing: rem(0.62) * 0.2, textTransform: 'uppercase' },
  /** Hints and notes. */
  caption: { fontFamily: fonts.body, fontSize: rem(0.72), lineHeight: rem(0.72) * 1.6, fontVariant: lining },
  /** Reading text. */
  body: { fontFamily: fonts.serif, fontSize: rem(0.95), lineHeight: rem(0.95) * 1.75, fontVariant: lining },
  reading: { fontFamily: fonts.serif, fontSize: rem(1.02), lineHeight: rem(1.02) * 1.85, fontVariant: lining },
  italic: { fontFamily: fonts.serifItalic, fontSize: rem(1.0), lineHeight: rem(1.0) * 1.6, fontVariant: lining },
  /** Names of things in lists and rows. */
  label: { fontFamily: fonts.serifSemibold, fontSize: rem(1.0), lineHeight: rem(1.0) * 1.35, fontVariant: lining },
  /** Section heading on the page. */
  section: { fontFamily: fonts.serifMedium, fontSize: rem(1.3), lineHeight: rem(1.3) * 1.25, fontVariant: lining },
  title: { fontFamily: fonts.serifMedium, fontSize: rem(1.6), lineHeight: rem(1.6) * 1.2, fontVariant: lining },
  greeting: { fontFamily: fonts.serifMedium, fontSize: rem(1.35), lineHeight: rem(1.35) * 1.3, fontVariant: lining },
  metric: { fontFamily: fonts.serifMedium, fontSize: 56, letterSpacing: -0.5, fontVariant: tabular },
  /** Big values in cards. */
  value: { fontFamily: fonts.serifMedium, fontSize: rem(1.3), fontVariant: tabular },
  number: { fontFamily: fonts.serifSemibold, fontSize: 20, fontVariant: tabular },
  button: { fontFamily: fonts.medium, fontSize: rem(0.85) * 0.9, letterSpacing: rem(0.85) * 0.9 * 0.25, textTransform: 'uppercase' },
  buttonSmall: { fontFamily: fonts.medium, fontSize: rem(0.7), letterSpacing: rem(0.7) * 0.15, textTransform: 'uppercase' },
  link: { fontFamily: fonts.medium, fontSize: rem(0.7), letterSpacing: rem(0.7) * 0.1, textTransform: 'uppercase', textDecorationLine: 'underline' },
};

/** Motion: slow and soft. */
export const motion = {
  /** Content fades in and rises this far. */
  rise: 10,
  enterMs: 700,
  colourMs: 250,
  themeMs: 600,
  revealMs: 1200,
};

/** The page glow, as CSS (web) for places that can use it directly. */
export const pageGlowCss = `radial-gradient(ellipse at 50% 0%, ${tokens.glow} 0%, ${tokens.background} 65%)`;

export const isWeb = Platform.OS === 'web';
