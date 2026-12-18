// Pure layout rules for pages: contents bars, lobby tiles and wide screens. No imports, so plain Node can test it.

/** Pages show "On this page" contents only when they have at least this many sections. */
export const MIN_SECTIONS = 3;

/** Lobby pages (the main tabs and hubs) may widen to this on iPad and desktop. */
export const LOBBY_WIDTH = 1000;
/** Reading text keeps a comfortable line length. */
export const READING_WIDTH = 700;
/** From this window width, reading pages put their contents in the left margin. */
export const MARGIN_CONTENTS_FROM = 1100;
/** Width of the margin contents list. */
export const MARGIN_CONTENTS_WIDTH = 200;

export type Ordered = { order: number };

/** Orders sections by when they first mounted, which follows the page from top to bottom. */
export function sortSections<T extends Ordered>(list: T[]): T[] {
  return [...list].sort((a, b) => a.order - b.order);
}

/** Whether a page has enough sections to deserve a contents bar. */
export function showsContents(count: number): boolean {
  return count >= MIN_SECTIONS;
}

/** Turns a section title into a stable id. */
export function sectionId(title: string): string {
  return title
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/** The scroll offset that brings a target measured on screen to just under the top of the viewport. */
export function scrollTarget(currentY: number, targetTop: number, viewportTop: number, margin = 12): number {
  return Math.max(0, currentY + (targetTop - viewportTop) - margin);
}

/**
 * Columns for a grid of door tiles. Three or four on a phone, more on wide screens, and fewer
 * when the person has chosen very large text, so names never crush into one letter per line.
 */
export function tileColumns(columnWidth: number, fontScale = 1, phoneColumns: 3 | 4 = 4): number {
  let cols = columnWidth >= 760 ? 6 : columnWidth >= 560 ? 5 : phoneColumns;
  if (columnWidth < 340) cols = Math.min(cols, 3);
  if (fontScale >= 1.35) cols = Math.max(2, cols - 1);
  if (fontScale >= 1.75) cols = 2;
  return cols;
}

/**
 * How many tiles to put in a row: never more than fit, and never a lone tile on the last row.
 * Four doors on a narrow phone become two rows of two rather than three and one.
 */
export function balancedColumns(count: number, maxColumns: number): number {
  if (count <= maxColumns) return Math.max(1, count);
  const rows = Math.ceil(count / maxColumns);
  return Math.ceil(count / rows);
}

/**
 * The content column for a window: its width, and how far a sideways row must reach past it on
 * each side to run to the screen edges.
 */
export function column(windowWidth: number, maxWidth: number, gutter: number): { width: number; bleed: number } {
  const width = Math.min(maxWidth, windowWidth - gutter * 2);
  return { width, bleed: Math.max(gutter, (windowWidth - width) / 2) };
}

/** Where the margin contents sit on a wide reading page, or null when the window is too narrow. */
export function marginContents(windowWidth: number, readingWidth = READING_WIDTH): { left: number; width: number } | null {
  if (windowWidth < MARGIN_CONTENTS_FROM) return null;
  const columnLeft = (windowWidth - readingWidth) / 2;
  const width = Math.min(MARGIN_CONTENTS_WIDTH, columnLeft - 48);
  if (width < 140) return null;
  return { left: columnLeft - width - 40, width };
}

/** Page height in screens: what "endless scrolling" is measured in. */
export function screens(pageHeight: number, screenHeight: number): number {
  return Math.round((pageHeight / screenHeight) * 10) / 10;
}
