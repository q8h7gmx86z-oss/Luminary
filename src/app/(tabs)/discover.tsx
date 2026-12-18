import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { NavyGlow } from '@/components/GameBadge';
import { Icon } from '@/components/Icon';
import { DoorGrid, MoreDoor, Shelf } from '@/components/lobby';
import { Overline, Screen } from '@/components/ui';
import { ARTICLES } from '@/content/content';
import { fonts, radii, type, useTheme } from '@/lib/theme';
import { EntryCard } from '@/real/ui';

/** Reading time at about 200 words a minute, never less than one. */
function minutes(body: string[]): number {
  const words = body.join(' ').split(/\s+/).length;
  return Math.max(1, Math.round(words / 200));
}

export default function Discover() {
  const t = useTheme();
  return (
    <Screen width="lobby">
      <View style={{ gap: 6 }}>
        <Overline>The Brain Observatory</Overline>
        <Text accessibilityRole="header" style={[type.title, { color: t.text }]}>
          Understand your own mind.
        </Text>
        <Text style={[type.body, { color: t.muted }]}>How the mind works, why each task is built the way it is, and what the evidence really says. Every claim is sourced.</Text>
      </View>

      <DoorGrid
        doors={[
          { label: 'The evidence', icon: 'search', note: 'Every paper', href: '/research' },
          { label: 'Programmes', icon: 'target', note: 'Four weeks', href: '/programmes' },
          { label: 'Memory courses', icon: 'book', note: 'Lessons', href: '/courses' },
          { label: 'Rafi Programme', glyph: '✦', note: 'Your plan', href: '/rafi' },
        ]}
      />

      <Shelf
        title="Read"
        items={ARTICLES}
        keyOf={(a) => a.id}
        itemWidth={220}
        render={(a, w) => (
          <Pressable
            accessibilityRole="link"
            accessibilityLabel={`${a.title}. ${minutes(a.body)} minute read.`}
            onPress={() => router.push(`/article/${a.id}`)}
          >
            {({ pressed }) => (
              <View style={{ width: w, minHeight: 176, padding: 14, gap: 8, borderRadius: radii.card, borderWidth: 1, borderColor: pressed ? t.gold : t.border, backgroundColor: t.surface }}>
                <Text style={[type.section, { color: t.text, fontSize: 16.5, lineHeight: 22 }]} numberOfLines={3}>{a.title}</Text>
                <Text style={[type.caption, { color: t.muted, lineHeight: 18, flex: 1 }]} numberOfLines={3}>{a.summary}</Text>
                <Text style={[type.overline, { color: t.muted, fontSize: 9.5 }]}>
                  {minutes(a.body)} min read · {a.sources.length} {a.sources.length === 1 ? 'source' : 'sources'}
                </Text>
              </View>
            )}
          </Pressable>
        )}
      />

      <MoreDoor title="What each door holds" summary="The evidence, the four-week programmes, the memory courses and the Rafi Programme, in a little more detail.">
        <Pressable accessibilityRole="button" accessibilityLabel="The evidence. Every game and tool linked to its peer-reviewed papers." onPress={() => router.push('/research')}>
          {({ pressed }) => (
            <View
              style={{
                backgroundColor: t.surface,
                borderRadius: radii.panel,
                borderWidth: 1,
                borderColor: t.border,
                padding: 18,
                gap: 6,
                overflow: 'hidden',
                opacity: pressed ? 0.92 : 1,
              }}
            >
              <NavyGlow height={160} color={t.primary} />
              <Overline color={t.lavender}>The evidence</Overline>
              <Text style={[type.section, { color: t.text, fontSize: 20 }]}>Don’t take our word for it</Text>
              <Text style={[type.caption, { color: t.muted }]}>
                Every game and tool, linked to the peer-reviewed papers behind it, with an honest rating of how strong the evidence is.
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <Text style={{ color: t.lavender, fontFamily: fonts.semibold, fontSize: 14 }}>Read the research</Text>
                <Icon name="arrow" size={16} color={t.lavender} />
              </View>
            </View>
          )}
        </Pressable>

        <EntryCard
          overline="Four-week programmes"
          title="A month with a purpose"
          detail="Faster Thinking, Memory Foundations, Steady Focus or The Whole Brain: one goal, weekly targets, tracked for you."
          href="/programmes"
          icon="target"
          colour={t.gold}
          cta="Choose a programme"
        />

        <EntryCard
          overline="Memory courses"
          title="Remember what matters"
          detail="The Memory Palace, and Remember for Good with your own recall deck. Short lessons with practice built in."
          href="/courses"
          icon="book"
          colour={t.teal}
          cta="Open the courses"
        />

        <Pressable accessibilityRole="button" onPress={() => router.push('/rafi')}>
          {({ pressed }) => (
            <View
              style={{
                backgroundColor: t.surface,
                borderRadius: radii.panel,
                borderWidth: 1,
                borderColor: t.border,
                padding: 18,
                gap: 6,
                overflow: 'hidden',
                opacity: pressed ? 0.92 : 1,
              }}
            >
              <NavyGlow height={160} color={t.gold} />
              <Overline color={t.gold}>The Rafi Programme</Overline>
              <Text style={[type.section, { color: t.text, fontSize: 20 }]}>Protect your brain for life</Text>
              <Text style={[type.caption, { color: t.muted }]}>The 14 changeable dementia risk factors, turned into your personal plan.</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
                <Text style={{ color: t.gold, fontFamily: fonts.semibold, fontSize: 14 }}>Open your plan</Text>
                <Icon name="arrow" size={16} color={t.gold} />
              </View>
            </View>
          )}
        </Pressable>
      </MoreDoor>
    </Screen>
  );
}
