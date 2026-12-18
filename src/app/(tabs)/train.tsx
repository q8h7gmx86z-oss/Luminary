import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { GameBadge, NavyGlow } from '@/components/GameBadge';
import { Icon } from '@/components/Icon';
import { DoorGrid, MoreDoor, Shelf } from '@/components/lobby';
import { Overline, Screen } from '@/components/ui';
import { savedScore } from '@/iq/items';
import { useStore } from '@/lib/store';
import { BenchmarkCard } from '@/training/BenchmarkCard';
import { ChampionshipsCard } from '@/training/ChampionshipsUI';
import { fonts, radii, type, useTheme } from '@/lib/theme';
import { AVAILABLE, EXPERIENCE_ORDER, EXPERIENCES, GAMES, SKILLS } from '@/training/catalog';
import { ChallengesCard } from '@/training/ChallengesCard';
import { GameId, MAX_LEVEL, Skill } from '@/training/engine';

const SKILL_LIST = Object.keys(SKILLS) as Skill[];

function GameCard({ game, width }: { game: GameId; width: number }) {
  const t = useTheme();
  const { state } = useStore();
  const info = GAMES[game];
  const playable = AVAILABLE.includes(game);
  const level = state.training.levels[game] ?? 1;
  const best = Math.max(0, ...state.training.results.filter((r) => r.game === game).map((r) => r.score));
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${info.name}, ${SKILLS[info.skill].name}, level ${level}${best > 0 ? `, best ${best}` : ''}`}
      disabled={!playable}
      onPress={() => router.push(`/play/${game}`)}
      style={({ pressed }) => ({
        width,
        minHeight: 0,
        padding: 12,
        borderRadius: 18,
        backgroundColor: t.surface,
        borderWidth: 1,
        borderColor: t.border,
        overflow: 'hidden',
        opacity: playable ? (pressed ? 0.85 : 1) : 0.5,
        transform: [{ scale: pressed ? 0.98 : 1 }],
      })}
    >
      <NavyGlow width={width} height={90} color={info.accent} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <GameBadge game={game} size={30} />
        <View style={{ flex: 1 }}>
          <Text numberOfLines={2} style={[type.label, { color: t.text, fontSize: 14.5, lineHeight: 18 }]}>{info.name}</Text>
          <Text numberOfLines={1} style={{ color: info.accent, fontFamily: fonts.medium, fontSize: 11 }}>{SKILLS[info.skill].name}</Text>
        </View>
      </View>
      <Text numberOfLines={2} style={[type.caption, { color: t.muted, marginTop: 8, fontSize: 12.5, lineHeight: 17, flex: 1 }]}>{playable ? info.tagline : 'Coming in the next update'}</Text>
      {playable ? (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 8 }}>
          <View style={{ flex: 1, height: 4, borderRadius: 2, backgroundColor: 'rgba(241, 240, 250, 0.08)', overflow: 'hidden' }}>
            <View style={{ width: `${Math.round((level / MAX_LEVEL) * 100)}%`, height: 4, backgroundColor: info.accent }} />
          </View>
          <Text style={[type.caption, { color: t.muted, fontSize: 11.5, fontVariant: ['tabular-nums'] }]}>{best > 0 ? `Lv ${level} · ${best}` : `Lv ${level}`}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

export default function Train() {
  const t = useTheme();
  const { state } = useStore();
  const [mode, setMode] = useState<'skill' | 'experience'>('skill');
  const all = Object.keys(GAMES) as GameId[];
  // Only offer experiences that have at least one game, so no row is empty.
  const feels = EXPERIENCE_ORDER.filter((e) => all.some((g) => GAMES[g].experiences.includes(e)));
  const rows: { key: string; title: string; colour?: string; note?: string; games: GameId[] }[] =
    mode === 'skill'
      ? SKILL_LIST.map((s) => ({ key: s, title: SKILLS[s].name, colour: SKILLS[s].color, games: all.filter((g) => GAMES[g].skill === s) }))
      : feels.map((e) => ({ key: e, title: EXPERIENCES[e].name, note: EXPERIENCES[e].description, games: all.filter((g) => GAMES[g].experiences.includes(e)) }));
  const count = all.length;
  const lastTest = state.training.tests?.length ? state.training.tests[state.training.tests.length - 1] : undefined;

  return (
    <Screen width="lobby">
      <View style={{ gap: 6 }}>
        <Overline>The cognitive laboratory</Overline>
        <Text accessibilityRole="header" style={[type.title, { color: t.text }]}>
          {count} tasks. Four skills.
        </Text>
        <Text style={[type.body, { color: t.muted }]}>Every task adapts to you, getting harder as you improve.</Text>
      </View>

      <DoorGrid
        doors={[
          { label: 'Workout', icon: 'train', note: 'Today’s plan', href: '/workout' },
          { label: 'Champion\u00ADships', a11y: 'The Neural Championships', icon: 'laurel', note: 'Events', href: '/championships' },
          { label: 'Benchmark', icon: 'target', note: 'Monthly', href: '/benchmark' },
          { label: 'Reasoning', icon: 'matrix', note: lastTest ? `${savedScore(lastTest)} / 100` : 'Assessment', href: '/iq' },
        ]}
      />

      <ChallengesCard />

      <View style={{ gap: 18 }}>
        <View accessibilityRole="radiogroup" accessibilityLabel="Browse games" style={{ flexDirection: 'row', borderRadius: 12, borderWidth: 1, borderColor: t.border, padding: 3 }}>
          {(['skill', 'experience'] as const).map((m) => (
            <Pressable
              key={m}
              accessibilityRole="radio"
              accessibilityState={{ checked: mode === m }}
              onPress={() => setMode(m)}
              style={{ flex: 1, minHeight: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center', backgroundColor: mode === m ? t.surface : 'transparent' }}
            >
              <Text style={{ color: mode === m ? t.text : t.muted, fontFamily: fonts.semibold, fontSize: 13.5 }}>{m === 'skill' ? 'By skill' : 'By experience'}</Text>
            </Pressable>
          ))}
        </View>
        {rows.map((r) => (
          <Shelf
            key={`${mode}-${r.key}`}
            title={r.title}
            colour={r.colour}
            note={r.note ? <Text style={[type.caption, { color: t.muted, marginTop: -4 }]}>{r.note}</Text> : undefined}
            items={r.games}
            keyOf={(g) => g}
            itemWidth={160}
            render={(g, w) => <GameCard game={g} width={w} />}
          />
        ))}
      </View>

      <MoreDoor title="More ways to train" summary="The Neural Championships and the Benchmark at a glance, and the Reasoning Assessment.">
        <ChampionshipsCard />
        <BenchmarkCard />
        <Pressable
          accessibilityRole="button"
          onPress={() => router.push('/iq')}
          style={({ pressed }) => ({
            backgroundColor: t.surface,
            borderRadius: radii.panel,
            borderWidth: 1,
            borderColor: t.border,
            padding: 18,
            gap: 6,
            overflow: 'hidden',
            opacity: pressed ? 0.92 : 1,
          })}
        >
          <NavyGlow height={170} />
          <Overline color={t.lavender}>Reasoning assessment</Overline>
          <Text style={[type.section, { color: t.text, fontSize: 19 }]}>Put your reasoning to the test</Text>
          <Text style={[type.caption, { color: t.muted }]}>
            20 timed questions on patterns, numbers and words. {lastTest ? `Last score ${savedScore(lastTest)} / 100.` : 'About 13 minutes.'}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 6 }}>
            <Text style={{ color: t.lavender, fontFamily: fonts.semibold, fontSize: 14 }}>Begin assessment</Text>
            <Icon name="arrow" size={16} color={t.lavender} />
          </View>
        </Pressable>
      </MoreDoor>

      <Pressable accessibilityRole="link" onPress={() => router.push('/preferences')} hitSlop={8}>
        <Text style={{ color: t.lavender, fontFamily: fonts.medium, fontSize: 14, textAlign: 'center' }}>Set your goal, pace, untimed mode and more</Text>
      </Pressable>
    </Screen>
  );
}
