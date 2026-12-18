import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { DoorGrid, Shelf } from '@/components/lobby';
import { cardLook } from '@/components/lobby';
import { Overline, Screen } from '@/components/ui';
import { ARTICLES } from '@/content/content';
import { fonts, radii, type, useTheme } from '@/lib/theme';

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
          { label: 'The evidence', icon: 'search', description: 'Every game and tool, linked to its peer-reviewed papers.', href: '/research' },
          { label: 'Four-week programmes', icon: 'target', description: 'One goal for a month, with weekly targets.', href: '/programmes' },
          { label: 'Memory courses', icon: 'book', description: 'The Memory Palace and Remember for Good.', href: '/courses' },
          { label: 'The Rafi Programme', glyph: '✦', colour: t.gold, description: 'The 14 changeable dementia risk factors, as your plan.', href: '/rafi' },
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
              <View style={[cardLook(t, pressed), { width: w, minHeight: 176, padding: 14, gap: 8 }]}>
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

    </Screen>
  );
}
