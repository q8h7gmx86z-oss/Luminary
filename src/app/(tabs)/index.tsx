import { Link, router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';

import { AuraNote } from '@/aura/Aura';
import { todayBrief } from '@/aura/script';
import { GameBadge, NavyGlow } from '@/components/GameBadge';
import { Icon } from '@/components/Icon';
import { useCountUp } from '@/components/motion';
import { networkLevels, SkillNetwork } from '@/components/SkillNetwork';
import { ChampionshipsCard } from '@/training/ChampionshipsUI';
import { LabToday } from '@/lab/WholeBrainCard';
import { ProgrammeCard } from '@/real/ProgrammeCard';
import { Body, Button, Card, Checkbox, DoorCard, Eyebrow, Heading, Italic, Overline, Screen, TextLink } from '@/components/ui';
import { GLYPH } from '@/components/chrome';
import { HABITS } from '@/content/content';
import { ResearchLink } from '@/components/Research';
import { dayKey } from '@/lib/logic';
import { useStore } from '@/lib/store';
import { fonts, radii, type, useTheme } from '@/lib/theme';
import { GAMES, SKILLS } from '@/training/catalog';
import { ChallengesCard } from '@/training/ChallengesCard';
import { GameId, MAX_LEVEL } from '@/training/engine';
import { forgivingStreak, GOAL_NAMES, weekOf } from '@/training/planner';
import { MAX_SHARPNESS } from '@/training/sharpness';
import { useSharpness } from '@/training/SharpnessCard';
import { useTodayPlan } from '@/training/usePlan';

function dateLine(): string {
  return new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return 'Good morning.';
  if (h < 18) return 'Good afternoon.';
  return 'Good evening.';
}

/** Three sessions a week is the schedule the research backs (see Learn). */
const WEEKLY_TARGET = 3;

function Stat({ label, value }: { label: string; value: string }) {
  const t = useTheme();
  return (
    <View style={{ flex: 1, borderTopWidth: 1, borderTopColor: t.accentLine, paddingTop: 10, gap: 4, alignItems: 'center' }}>
      <Text style={[type.overline, { color: t.muted, fontSize: 10 }]}>{label}</Text>
      <Text style={[type.value, { color: t.gold }]}>{value}</Text>
    </View>
  );
}

/** The hero: one performance score, what it means, and the skill network lighting up behind it. */
function PerformancePanel() {
  const t = useTheme();
  const { width } = useWindowDimensions();
  const { state } = useStore();
  const { now, history, first } = useSharpness();
  const score = useCountUp(now.total);
  const [why, setWhy] = useState(false);
  const today = dayKey();
  const { results, workouts, levels } = state.training;
  const empty = history.length === 0;
  const gain = first !== undefined && history.length > 1 ? now.total - first : 0;

  const active = new Set([...workouts, ...results.map((r) => r.day)]);
  const streak = forgivingStreak(active, today);
  const week = new Set(weekOf(today));
  const thisWeek = workouts.filter((w) => week.has(w)).length;
  const played = new Set(results.map((r) => r.game));
  const netW = Math.min(250, Math.round(Math.min(width, 640) * 0.6));

  return (
    <View style={{ backgroundColor: t.surfaceRaised, borderRadius: radii.panel, borderWidth: 1, borderColor: t.accentLine, padding: 22, paddingBottom: 18, overflow: 'hidden' }}>
      <NavyGlow color={t.gold} />
      <View style={{ position: 'absolute', right: -24, top: -10 }}>
        <SkillNetwork width={netW} height={Math.round(netW * 0.74)} level={networkLevels(levels, played, MAX_LEVEL)} dim={empty ? 0.5 : 0.9} />
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel="What the performance score means"
        onPress={() => setWhy(!why)}
        hitSlop={8}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}
      >
        <Overline color={t.gold}>Performance score</Overline>
        <Icon name="info" size={13} color={t.gold} strokeWidth={1.6} />
      </Pressable>

      {empty ? (
        <View style={{ marginTop: 10, gap: 6, maxWidth: 220 }}>
          <Text style={[type.title, { color: t.gold }]}>Not yet measured</Text>
          <Text style={[type.caption, { color: t.muted }]}>Your first workout sets your baseline. Every session after is measured against it.</Text>
        </View>
      ) : (
        <>
          <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 6, marginTop: 8 }}>
            <Text style={[type.metric, { color: t.gold, lineHeight: 60 }]} accessibilityLabel={`${now.total} out of ${MAX_SHARPNESS}`}>
              {score}
            </Text>
            <Text style={[type.number, { color: t.muted, fontSize: 15, fontFamily: fonts.body }]}>/ {MAX_SHARPNESS}</Text>
          </View>
          {gain > 0 ? (
            <View style={{ alignSelf: 'flex-start', marginTop: 8, borderColor: t.accentLine, borderWidth: 1, borderRadius: 999, height: 26, paddingHorizontal: 10, justifyContent: 'center' }}>
              <Text style={{ color: t.gold, fontFamily: fonts.medium, fontSize: 11, letterSpacing: 1.4, textTransform: 'uppercase' }}>+{gain} since baseline</Text>
            </View>
          ) : null}
          <Text style={[type.caption, { color: t.muted, marginTop: 10, maxWidth: 220 }]}>
            Your progress on Luminary's tasks, against your own baseline. Not a medical measure.
          </Text>
        </>
      )}

      {why ? (
        <Text style={[type.caption, { color: t.text, marginTop: 10 }]}>
          The score combines your level and accuracy across the four skills you train: processing speed, working memory, attention
          control and flexibility. Each skill counts for up to {MAX_SHARPNESS / 4} points. It compares you only with yourself, never with
          other people, and it does not diagnose or measure brain health.
        </Text>
      ) : null}

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Stat label="Streak" value={`${streak} ${streak === 1 ? 'day' : 'days'}`} />
        <Stat label="Session" value={`${state.settings.sessionMinutes} min`} />
        <Stat label="This week" value={`${Math.min(thisWeek, WEEKLY_TARGET)} of ${WEEKLY_TARGET}`} />
      </View>
    </View>
  );
}

function WorkoutRow({ game, reason }: { game: GameId; reason: string }) {
  const t = useTheme();
  const { state } = useStore();
  const info = GAMES[game];
  const level = state.training.levels[game] ?? 1;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: radii.card, borderWidth: 1, borderColor: t.hairline, backgroundColor: t.surfaceRaised }}>
      <GameBadge game={game} size={40} />
      <View style={{ flex: 1, gap: 2 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Text style={[type.label, { color: t.text }]}>{info.name}</Text>
          <Text style={[type.caption, { color: t.muted, fontVariant: ['tabular-nums'] }]}>Lv {level}</Text>
        </View>
        <Text style={[type.overline, { color: t.gold, opacity: 0.9 }]}>{SKILLS[info.skill].name}</Text>
        <Text style={[type.caption, { color: t.muted }]}>{reason}</Text>
        <View style={{ height: 4, borderRadius: 2, backgroundColor: t.hairline, marginTop: 6, overflow: 'hidden' }}>
          <View style={{ width: `${Math.round((level / MAX_LEVEL) * 100)}%`, height: 4, borderRadius: 2, backgroundColor: t.silver, opacity: 0.85 }} />
        </View>
      </View>
    </View>
  );
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Aura's briefing for today, from the plan and the person's recent training. */
function TodayBrief({ plan }: { plan: ReturnType<typeof useTodayPlan> }) {
  const { state } = useStore();
  const today = dayKey();
  const { results, workouts } = state.training;
  const days = [...workouts, ...results.map((r) => r.day)].filter((d) => d < today).sort();
  const last = days[days.length - 1];
  const daysAway = last ? Math.round((Date.parse(today) - Date.parse(last)) / DAY_MS) : null;
  const week = new Set(weekOf(today));
  const targeted = plan.find((p) => p.kind === 'targeted');
  return (
    <AuraNote
      ask="today's training"
      line={todayBrief({
        firstVisit: results.length === 0,
        workedOut: workouts.includes(today),
        daysAway,
        tasks: plan.length,
        minutes: state.settings.sessionMinutes,
        targeted: targeted
          ? { skill: SKILLS[GAMES[targeted.game].skill].name, stalled: targeted.reason.includes('levelled off'), goal: targeted.reason.startsWith('Your goal') }
          : undefined,
        thisWeek: workouts.filter((w) => week.has(w)).length,
        weeklyTarget: WEEKLY_TARGET,
      })}
    />
  );
}

const DOORS: { glyph: string; name: string; description: string; href: string }[] = [
  { glyph: '△', name: 'Train', description: 'Every task, by skill or by feel.', href: '/train' },
  { glyph: '○', name: 'Progress', description: 'Your results against your own baseline.', href: '/progress' },
  { glyph: '✦', name: 'Focus', description: 'Tools for attention and getting started.', href: '/focus' },
  { glyph: '∴', name: 'Learn', description: 'The science behind each exercise.', href: '/learn' },
  { glyph: '✦', name: 'Championships', description: 'Adaptive events and a season to run.', href: '/championships' },
  { glyph: '☾', name: 'The Rafi Programme', description: 'Long-term brain health, step by step.', href: '/rafi' },
];

/** Doors into the main sections: three across on wide screens, rows on narrow ones. */
function Doors() {
  const { width } = useWindowDimensions();
  const narrow = width <= 560;
  const perRow = narrow ? 1 : 3;
  const rows: (typeof DOORS)[] = [];
  for (let i = 0; i < DOORS.length; i += perRow) rows.push(DOORS.slice(i, i + perRow));
  return (
    <View style={{ gap: 12 }}>
      {rows.map((r, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
          {r.map((d) => (
            <DoorCard key={d.name} glyph={d.glyph} name={d.name} description={d.description} row={narrow} onPress={() => router.push(d.href as never)} />
          ))}
        </View>
      ))}
    </View>
  );
}

export default function Today() {
  const { state, toggleHabit } = useStore();
  const t = useTheme();
  const today = dayKey();
  const done = state.habits[today] ?? [];
  const mood = state.moods[today];
  const sleep = state.sleeps[today];

  const plan = useTodayPlan();
  const prefs = state.settings;
  const workedOut = state.training.workouts.includes(today);

  const openSteps = state.tasks.flatMap((task) => task.steps.filter((s) => !s.done).map((s) => ({ task, s })));
  const next = openSteps[0];

  return (
    <Screen>
      <View style={{ gap: 10, alignItems: 'center' }}>
        <Eyebrow>The cognitive performance studio</Eyebrow>
        <Text style={[type.subtitle, { color: t.muted, textAlign: 'center' }]}>{dateLine()}</Text>
        <Text accessibilityRole="header" style={[type.greeting, { color: t.text, textAlign: 'center', marginTop: 8 }]}>
          {greeting()}
        </Text>
        <Italic style={{ textAlign: 'center', maxWidth: 480 }}>
          {workedOut
            ? 'Today’s session is banked. Anything more today is optional practice.'
            : `Today’s workout is ready: ${plan.length} tasks, about ${prefs.sessionMinutes} minutes, chosen from your recent results.`}
        </Italic>
      </View>

      <PerformancePanel />

      <TodayBrief plan={plan} />

      <View style={{ gap: 12 }}>
        <Heading>{workedOut ? `${GLYPH.star}  Train again  ${GLYPH.star}` : `${GLYPH.star}  Today’s workout  ${GLYPH.star}`}</Heading>
        <Text style={[type.subtitle, { color: t.muted, textAlign: 'center' }]}>
          {prefs.sessionMinutes} min · {GOAL_NAMES[prefs.goal]} · 1-minute breathing warm-up
        </Text>
        <View style={{ gap: 8 }}>
          {plan.map((p) => (
            <WorkoutRow key={p.game} game={p.game} reason={p.reason} />
          ))}
        </View>
        <View style={{ alignItems: 'center', gap: 14, marginTop: 6 }}>
          <Button label={workedOut ? 'Train again' : 'Begin workout'} onPress={() => router.push('/workout')} />
          <TextLink center label="Change length, goal or pace" onPress={() => router.push('/preferences')} />
        </View>
      </View>

      <Doors />

      <ProgrammeCard />

      <LabToday />

      <ChampionshipsCard />

      <ChallengesCard />

      <Card>
        <Heading>Quick check-ins</Heading>
        <View style={{ gap: 8 }}>
          <Button
            kind={mood ? 'secondary' : 'primary'}
            label={mood ? 'Mood logged today' : 'Log mood, energy and focus'}
            onPress={() => router.push('/mood')}
          />
          <Button
            kind={sleep ? 'secondary' : 'primary'}
            label={sleep ? 'Sleep logged today' : 'Log last night’s sleep'}
            onPress={() => router.push('/sleep')}
          />
        </View>
      </Card>

      {next ? (
        <Card>
          <Heading>Your next step</Heading>
          <Body muted>{next.task.title}</Body>
          <Body>{next.s.text}</Body>
          <Button kind="secondary" label="Open Focus" onPress={() => router.push('/focus')} />
        </Card>
      ) : null}

      <Card>
        <Heading>Daily brain habits</Heading>
        <Body muted>Your training outside the app. Each one is backed by the research below.</Body>
        {HABITS.map((h) => (
          <View key={h.id}>
            <Checkbox checked={done.includes(h.id)} label={h.label} onPress={() => toggleHabit(h.id)} />
            <Text style={[type.caption, { color: t.muted, marginLeft: 36 }]}>{h.why}</Text>
            <View style={{ marginLeft: 36, marginTop: 4 }}>
              <ResearchLink id={h.id} />
            </View>
          </View>
        ))}
        <TextLink label="Your full brain health plan: the Rafi Programme" onPress={() => router.push('/rafi')} />
      </Card>
    </Screen>
  );
}
