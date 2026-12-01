// Brand colours, read from the one theme module (src/lib/theme.ts). Kept for older imports.
import { alpha, tokens } from './theme';

export const NAVY = tokens.surfaceRaised;
/** Raised tiles and tracks inside a panel. */
export const NAVY_TILE = '#17224A';
export const NAVY_LINE = alpha(tokens.gold, 0.22);
/** Champagne gold. */
export const GOLD = tokens.gold;
/** Body text on navy. */
export const ON_NAVY = tokens.text;
export const ON_NAVY_MUTED = tokens.textSoft;
export const ON_NAVY_FAINT = tokens.textMuted;
/** The accent (gold) and the secondary accent (silver). Names kept for older imports. */
export const VIOLET = tokens.gold;
export const LAVENDER = tokens.silver;
