import { Href, router } from 'expo-router';
import React, { createContext, useContext, useState } from 'react';
import { Pressable, PressableStateCallbackType, ScrollView, Text, useWindowDimensions, View, ViewStyle } from 'react-native';

import { balancedColumns, tileColumns } from '@/lib/pagelayout';
import { fonts, radii, space, useTheme } from '@/lib/theme';

import { Icon, IconName } from './Icon';

/*
 * Lobby building blocks: pages that open onto many things fit in about three screens by showing
 * doors, not contents. A compact grid of tiles at the top, one sideways row per category with an
 * "All N" link that opens the row in place, and one door that holds the secondary areas.
 * Nothing is removed; it is all one tap away.
 */

type HoverState = PressableStateCallbackType & { hovered?: boolean };

/** The page column, provided by Screen, so rows can run to the screen edges. */
export const ColumnContext = createContext<{ width: number; bleed: number }>({ width: 360, bleed: 18 });
export const useColumn = () => useContext(ColumnContext);

export type Door = {
  /** Short. A long single word can carry a soft hyphen (\u00AD) so it breaks cleanly on narrow tiles. */
  label: string;
  /** A line icon, or a glyph such as ✦. */
  icon?: IconName;
  glyph?: string;
  colour?: string;
  /** A short status under the name, such as "2 of 5". */
  note?: string;
  /** One line on what is behind the door. Doors with descriptions lay out as rows. */
  description?: string;
  href?: Href;
  onPress?: () => void;
  /** What VoiceOver says, if the label alone is not enough. */
  a11y?: string;
};

/** A compact grid of door tiles: icon and name, three or four across on a phone. */
export function DoorGrid({ doors, phoneColumns = 4 }: { doors: Door[]; phoneColumns?: 3 | 4 }) {
  const { width } = useColumn();
  const { fontScale } = useWindowDimensions();
  if (doors.some((d) => d.description)) {
    // Described doors: one clear row each on a phone, two across on wide screens.
    const cols = width >= 560 && fontScale < 1.35 ? 2 : 1;
    const w = Math.floor((width - 10 * (cols - 1)) / cols);
    return (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
        {doors.map((d) => (
          <DoorRow key={d.label} door={d} width={w} />
        ))}
      </View>
    );
  }
  const cols = balancedColumns(doors.length, tileColumns(width, fontScale, phoneColumns));
  const gap = 8;
  const tile = Math.floor((width - gap * (cols - 1)) / cols);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {doors.map((d) => (
        <DoorTile key={d.label} door={d} width={tile} />
      ))}
    </View>
  );
}

function DoorTile({ door, width }: { door: Door; width: number }) {
  const t = useTheme();
  // Large Dynamic Type: let names take a third line rather than cutting them off. Tiles have no
  // fixed height, so they grow with the text.
  const big = useWindowDimensions().fontScale >= 1.3;
  const colour = door.colour ?? t.gold;
  const go = door.onPress ?? (door.href ? () => router.push(door.href as Href) : undefined);
  return (
    <Pressable
      accessibilityRole={door.href ? 'link' : 'button'}
      accessibilityLabel={door.a11y ?? (door.note ? `${door.label}. ${door.note}` : door.label)}
      onPress={go}
      style={{ width }}
    >
      {(s) => {
        const hot = (s as HoverState).hovered || s.pressed;
        return (
          <View
            style={{
              minHeight: 78,
              paddingVertical: 12,
              paddingHorizontal: 6,
              ...cardLook(t, Boolean(hot)),
              alignItems: 'center',
              justifyContent: 'center',
              gap: 7,
            }}
          >
            {door.icon ? (
              <Icon name={door.icon} size={22} color={colour} strokeWidth={1.6} />
            ) : (
              <Text style={{ color: colour, fontSize: 21, lineHeight: 24, fontFamily: fonts.serif }}>{door.glyph ?? '✦'}</Text>
            )}
            <Text numberOfLines={big ? 3 : 2} style={{ color: t.text, fontFamily: fonts.medium, fontSize: 12.5, lineHeight: 16, textAlign: 'center' }}>
              {door.label}
            </Text>
            {door.note ? (
              <Text numberOfLines={1} style={{ color: t.textMuted, fontFamily: fonts.body, fontSize: 10.5, textAlign: 'center' }}>
                {door.note}
              </Text>
            ) : null}
          </View>
        );
      }}
    </Pressable>
  );
}

/** The shared look of every card in a lobby: brand navy fill, a fine gold line, gold when touched. */
export function cardLook(t: ReturnType<typeof useTheme>, hot: boolean): ViewStyle {
  return {
    borderRadius: radii.card,
    borderWidth: 1,
    borderColor: hot ? t.gold : t.cardLine,
    backgroundColor: hot ? t.brandHover : t.brandCard,
  };
}

function DoorRow({ door, width }: { door: Door; width: number }) {
  const t = useTheme();
  const colour = door.colour ?? t.gold;
  const go = door.onPress ?? (door.href ? () => router.push(door.href as Href) : undefined);
  return (
    <Pressable
      accessibilityRole={door.href ? 'link' : 'button'}
      accessibilityLabel={door.a11y ?? [door.label, door.description, door.note].filter(Boolean).join('. ')}
      onPress={go}
      style={{ width }}
    >
      {(s) => {
        const hot = Boolean((s as HoverState).hovered || s.pressed);
        return (
          <View style={[cardLook(t, hot), { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, paddingVertical: 12, paddingHorizontal: 16 }]}>
            <View style={{ width: 28, alignItems: 'center' }}>
              {door.icon ? (
                <Icon name={door.icon} size={22} color={colour} strokeWidth={1.6} />
              ) : (
                <Text style={{ color: colour, fontSize: 21, lineHeight: 24, fontFamily: fonts.serif }}>{door.glyph ?? '✦'}</Text>
              )}
            </View>
            <View style={{ flex: 1, gap: 2 }}>
              <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
                <Text style={{ flex: 1, color: t.text, fontFamily: fonts.medium, fontSize: 15 }}>{door.label}</Text>
                {door.note ? <Text style={{ color: t.textMuted, fontFamily: fonts.body, fontSize: 12 }}>{door.note}</Text> : null}
              </View>
              {door.description ? <Text style={{ color: t.textSoft, fontFamily: fonts.body, fontSize: 13, lineHeight: 18 }}>{door.description}</Text> : null}
            </View>
            <Icon name="arrow" size={15} color={t.textMuted} />
          </View>
        );
      }}
    </Pressable>
  );
}

/** A heading with an optional link on the right. */
function RowHeader({ title, colour, action, actionA11y, onAction, expanded }: { title: string; colour?: string; action?: string; actionA11y?: string; onAction?: () => void; expanded?: boolean }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 }}>
      {colour ? <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: colour }} /> : null}
      <Text accessibilityRole="header" style={{ flex: 1, color: t.text, fontFamily: fonts.semibold, fontSize: 15 }}>
        {title}
      </Text>
      {action && onAction ? (
        <Pressable accessibilityRole="button" accessibilityLabel={actionA11y ?? action} accessibilityState={{ expanded }} aria-expanded={expanded} onPress={onAction} hitSlop={8} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 4 }}>
          {(s) => (
            <Text style={{ color: (s as HoverState).hovered || s.pressed ? t.gold : t.silver, fontFamily: fonts.medium, fontSize: 13 }}>{action}</Text>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * One category as a row that swipes sideways. "All N ›" opens the row in place as a grid;
 * "Show less" folds it back. Cards keep the same width either way.
 */
export function Shelf<T>({
  title,
  items,
  render,
  keyOf,
  itemWidth = 148,
  colour,
  note,
  name,
}: {
  title: string;
  /** What screen readers call the row, when the title carries extra figures. */
  name?: string;
  items: T[];
  render: (item: T, width: number) => React.ReactNode;
  keyOf: (item: T) => string;
  itemWidth?: number;
  colour?: string;
  /** A line under the heading. */
  note?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { width, bleed } = useColumn();
  const gap = 10;
  const fits = Math.max(1, Math.floor((width + gap) / (itemWidth + gap)));
  const needsMore = items.length > fits;
  // When open, cards share the column evenly so the grid lines up at both edges.
  const gridWidth = Math.floor((width - gap * (fits - 1)) / fits);
  return (
    <View style={{ gap: 8 }}>
      <RowHeader
        title={title}
        colour={colour}
        action={needsMore ? (open ? 'Show less' : `All ${items.length}  ›`) : undefined}
        actionA11y={open ? `Show less of ${name ?? title}` : `Show all ${items.length} in ${name ?? title}`}
        expanded={open}
        onAction={() => setOpen((o) => !o)}
      />
      {note}
      {open ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
          {items.map((it) => (
            <View key={keyOf(it)} style={{ width: gridWidth }}>
              {render(it, gridWidth)}
            </View>
          ))}
        </View>
      ) : (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={{ marginHorizontal: -bleed }}
          contentContainerStyle={{ paddingHorizontal: bleed, gap }}
          accessibilityLabel={name ?? title}
        >
          {items.map((it) => (
            <View key={keyOf(it)} style={{ width: itemWidth }}>
              {render(it, itemWidth)}
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

/** One door that holds a page's secondary areas. It opens in place. */
export function MoreDoor({ title, summary, children, style }: { title: string; summary: string; children: React.ReactNode; style?: ViewStyle }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  return (
    <View style={[{ gap: space.xl }, style]}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} aria-expanded={open} accessibilityLabel={`${title}. ${summary}`} onPress={() => setOpen((o) => !o)}>
        {(s) => {
          const hot = (s as HoverState).hovered || s.pressed;
          return (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 12,
                paddingVertical: 14,
                paddingHorizontal: 16,
                borderRadius: radii.card,
                borderWidth: 1,
                borderColor: hot || open ? t.gold : t.cardLine,
                backgroundColor: hot ? t.brandHover : t.brandCard,
              }}
            >
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={{ color: t.gold, fontFamily: fonts.medium, fontSize: 12.5, letterSpacing: 1.8, textTransform: 'uppercase' }}>{title}</Text>
                <Text style={{ color: t.textSoft, fontFamily: fonts.body, fontSize: 13, lineHeight: 18 }}>{summary}</Text>
              </View>
              <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}>
                <Icon name="arrow" size={16} color={t.gold} />
              </View>
            </View>
          );
        }}
      </Pressable>
      {open ? children : null}
    </View>
  );
}
