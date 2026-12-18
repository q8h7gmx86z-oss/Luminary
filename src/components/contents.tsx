import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { HostInstance, Pressable, ScrollViewInstance, Text, View, ViewStyle } from 'react-native';

import { scrollTarget, sectionId, showsContents, sortSections } from '@/lib/pagelayout';
import { fonts, radii, space, useTheme } from '@/lib/theme';

/*
 * "On this page" contents for long reading pages.
 *
 * Each <Section> registers itself with the page through PageContext. The page (Screen) shows a
 * row of chips under the title once three or more sections have registered, a floating
 * "Contents" button after the reader has scrolled more than a screen, and on wide screens a
 * fixed list in the left margin instead of both. Positions are measured on screen at the moment
 * a chip is tapped, so sections that move (expanding cards, late data) are never out of date.
 */

type Measurable = Pick<HostInstance, 'measureInWindow'>;

export type SectionEntry = {
  id: string;
  title: string;
  order: number;
  node: React.RefObject<HostInstance | null>;
  /** Opens a folded section before the page scrolls to it. */
  reveal?: () => void;
};

type PageApi = {
  sections: SectionEntry[];
  register: (entry: SectionEntry) => () => void;
  scrollToSection: (id: string) => void;
  scrollToContents: () => void;
  scrollToTop: () => void;
  /** Where the chips row is, so the floating button can bring the reader back to it. */
  chipsRef: React.RefObject<HostInstance | null>;
  /** Wide screens show the contents in the margin instead of chips. */
  inMargin: boolean;
};

const PageContext = createContext<PageApi | null>(null);

export function usePageContents(): PageApi | null {
  return useContext(PageContext);
}

/** Mount order across the app; sections of one page mount top to bottom. */
let nextOrder = 0;

/** Wraps the page's scroll view: holds the section registry and does the scrolling. */
export function PageContentsProvider({
  children,
  scrollRef,
  viewportRef,
  scrollY,
  inMargin,
}: {
  children: React.ReactNode;
  inMargin: boolean;
  scrollRef: React.RefObject<ScrollViewInstance | null>;
  /** A view whose top edge is the top of the scrolling area. */
  viewportRef: React.RefObject<HostInstance | null>;
  scrollY: React.RefObject<number>;
}) {
  const [sections, setSections] = useState<SectionEntry[]>([]);
  const chipsRef = useRef<HostInstance | null>(null);

  // Mount order is right on first render. When a section mounts later (a card that opens, data that
  // arrives), re-read where each one sits on screen so the contents keep following the page.
  const ids = sections.map((x) => x.id).join('|');
  useEffect(() => {
    if (sections.length < 2) return;
    let live = true;
    Promise.all(
      sections.map(
        (x) => new Promise<{ id: string; y: number }>((done) => {
          const node = x.node.current;
          if (!node) return done({ id: x.id, y: Number.MAX_SAFE_INTEGER });
          node.measureInWindow((_x: number, y: number) => done({ id: x.id, y }));
        }),
      ),
    ).then((ys) => {
      if (!live) return;
      const rank = new Map(ys.map((v) => [v.id, v.y]));
      setSections((list) => {
        const next = [...list].sort((a, b) => (rank.get(a.id) ?? 0) - (rank.get(b.id) ?? 0) || a.order - b.order);
        return next.every((v, i) => v === list[i]) ? list : next;
      });
    });
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  const register = useCallback((entry: SectionEntry) => {
    setSections((list) => sortSections([...list.filter((s) => s.id !== entry.id), entry]));
    return () => setSections((list) => list.filter((s) => s.id !== entry.id));
  }, []);

  const scrollToNode = useCallback(
    (node: Measurable | null | undefined) => {
      const viewport = viewportRef.current;
      if (!node || !viewport) return;
      node.measureInWindow((_x: number, y: number) => {
        viewport.measureInWindow((_vx: number, vy: number) => {
          scrollRef.current?.scrollTo({ y: scrollTarget(scrollY.current ?? 0, y, vy), animated: true });
        });
      });
    },
    [scrollRef, scrollY, viewportRef],
  );

  const api = useMemo<PageApi>(
    () => ({
      sections,
      register,
      chipsRef,
      inMargin,
      scrollToSection: (id) => {
        const entry = sections.find((x) => x.id === id);
        if (!entry) return;
        entry.reveal?.();
        // Let an opened section lay out before measuring where it is.
        requestAnimationFrame(() => scrollToNode(entry.node.current));
      },
      scrollToContents: () => scrollToNode(chipsRef.current),
      scrollToTop: () => scrollRef.current?.scrollTo({ y: 0, animated: true }),
    }),
    [inMargin, register, scrollRef, scrollToNode, sections],
  );

  return <PageContext.Provider value={api}>{children}</PageContext.Provider>;
}

/**
 * One section of a reading page. It appears in the page's contents under `title`.
 * Pass `heading` to draw the standard section heading as well.
 * Pass `fold` to show only a heading row (and `summary`) until the reader opens it; a chip in the
 * contents opens it too. `startOpen` decides how it begins.
 */
export function Section({
  title,
  children,
  style,
  heading,
  fold,
  startOpen = false,
  summary,
}: {
  title: string;
  children: React.ReactNode;
  style?: ViewStyle;
  heading?: boolean;
  fold?: boolean;
  startOpen?: boolean;
  summary?: string;
}) {
  const page = usePageContents();
  const t = useTheme();
  const ref = useRef<HostInstance | null>(null);
  const order = useRef(nextOrder++).current;
  const [open, setOpen] = useState(!fold || startOpen);
  const register = page?.register;
  const reveal = useCallback(() => setOpen(true), []);
  useEffect(
    () => (register ? register({ id: sectionId(title), title, order, node: ref, reveal: fold ? reveal : undefined }) : undefined),
    [register, title, order, fold, reveal],
  );
  return (
    <View ref={ref} style={[{ gap: space.md }, style]}>
      {fold ? (
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          aria-expanded={open}
          accessibilityLabel={summary && !open ? `${title}. ${summary}` : title}
          onPress={() => setOpen((o) => !o)}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, borderBottomWidth: 1, borderBottomColor: t.divider, paddingBottom: 8 }}
        >
          <View style={{ flex: 1, gap: 2 }}>
            <Text accessibilityRole="header" style={{ color: t.text, fontFamily: fonts.serifMedium, fontSize: 22, lineHeight: 28 }}>
              {title}
            </Text>
            {summary && !open ? <Text style={{ color: t.textMuted, fontFamily: fonts.body, fontSize: 13, lineHeight: 18 }}>{summary}</Text> : null}
          </View>
          <Text style={{ color: t.gold, fontSize: 16 }}>{open ? '−' : '+'}</Text>
        </Pressable>
      ) : heading ? (
        <Text accessibilityRole="header" style={{ color: t.text, fontFamily: fonts.serifMedium, fontSize: 24, lineHeight: 30 }}>
          {title}
        </Text>
      ) : null}
      {open ? children : null}
    </View>
  );
}

/** "On this page": one chip per section. Shown only when there are three or more. */
export function ContentsChips() {
  const page = usePageContents();
  const t = useTheme();
  if (!page || page.inMargin || !showsContents(page.sections.length)) return null;
  return (
    <View ref={page.chipsRef} style={{ gap: 8 }} accessibilityRole="summary" accessibilityLabel="On this page">
      <Text style={{ color: t.textMuted, fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: 1.8, textTransform: 'uppercase' }}>On this page</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {page.sections.map((s) => (
          <Pressable
            key={s.id}
            accessibilityRole="link"
            accessibilityLabel={`Go to ${s.title}`}
            onPress={() => page.scrollToSection(s.id)}
            hitSlop={4}
            style={({ pressed }) => ({
              minHeight: 32,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: radii.chip,
              borderWidth: 1,
              borderColor: pressed ? t.gold : t.chipLine,
              backgroundColor: pressed ? t.brandSelected : 'transparent',
              justifyContent: 'center',
            })}
          >
            <Text style={{ color: t.textSoft, fontFamily: fonts.medium, fontSize: 13 }}>{s.title}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

/** Small floating button that returns the reader to the chips. */
export function FloatingContents({ visible, bottom }: { visible: boolean; bottom: number }) {
  const page = usePageContents();
  const t = useTheme();
  if (!page || !visible || !showsContents(page.sections.length)) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Contents. Back to the list of sections"
      onPress={page.scrollToContents}
      style={({ pressed }) => ({
        position: 'absolute',
        right: 16,
        bottom,
        minHeight: 40,
        paddingHorizontal: 16,
        borderRadius: radii.chip,
        borderWidth: 1,
        borderColor: t.gold,
        backgroundColor: pressed ? t.brandHover : t.brandCard,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        shadowColor: '#000',
        shadowOpacity: 0.35,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
        elevation: 6,
      })}
    >
      <Text style={{ color: t.gold, fontSize: 14 }}>☰</Text>
      <Text style={{ color: t.gold, fontFamily: fonts.medium, fontSize: 12.5, letterSpacing: 1.4, textTransform: 'uppercase' }}>Contents</Text>
    </Pressable>
  );
}

/** Wide screens: the contents as a fixed list in the left margin, with Back to the top. */
export function MarginContents({ left, top, width }: { left: number; top: number; width: number }) {
  const page = usePageContents();
  const t = useTheme();
  if (!page || !showsContents(page.sections.length)) return null;
  return (
    <View style={{ position: 'absolute', left, top, width, gap: 4 }} accessibilityRole="summary" accessibilityLabel="On this page">
      <Text style={{ color: t.textMuted, fontFamily: fonts.medium, fontSize: 10.5, letterSpacing: 1.8, textTransform: 'uppercase', marginBottom: 6 }}>On this page</Text>
      {page.sections.map((s) => (
        <Pressable key={s.id} accessibilityRole="link" accessibilityLabel={`Go to ${s.title}`} onPress={() => page.scrollToSection(s.id)}>
          {({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => (
            <Text
              style={{
                color: pressed || hovered ? t.gold : t.textSoft,
                fontFamily: fonts.body,
                fontSize: 14,
                lineHeight: 19,
                paddingVertical: 6,
                paddingLeft: 10,
                borderLeftWidth: 1,
                borderLeftColor: pressed || hovered ? t.gold : t.divider,
              }}
            >
              {s.title}
            </Text>
          )}
        </Pressable>
      ))}
      <Pressable accessibilityRole="link" onPress={page.scrollToTop} style={{ marginTop: 12 }}>
        {({ hovered }: { pressed: boolean; hovered?: boolean }) => (
          <Text style={{ color: hovered ? t.gold : t.silver, fontFamily: fonts.medium, fontSize: 12.5, letterSpacing: 1.2 }}>↑  Back to the top</Text>
        )}
      </Pressable>
    </View>
  );
}
