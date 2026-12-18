import { router, Stack } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { QuoteCard, VERDICT_COLOR, VerdictChip } from '@/components/Research';
import { MoreDoor, Shelf } from '@/components/lobby';
import { Overline, Screen } from '@/components/ui';
import { EVIDENCE, Evidence, PAPERS, Verdict, VERDICTS } from '@/content/research';
import { radii, type, useTheme } from '@/lib/theme';

const GROUPS: { kind: Evidence['kind']; title: string }[] = [
  { kind: 'game', title: 'Games' },
  { kind: 'task', title: 'Tools and tasks' },
  { kind: 'habit', title: 'Daily habits' },
];

function EvidenceTile({ e, width }: { e: Evidence; width: number }) {
  const t = useTheme();
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${e.name}. ${VERDICTS[e.verdict].label}.`} onPress={() => router.push(`/research/${e.id}`)}>
      {({ pressed }) => (
        <View style={{ width, minHeight: 168, padding: 14, gap: 8, borderRadius: radii.card, borderWidth: 1, borderColor: pressed ? t.gold : t.border, backgroundColor: t.surface }}>
          <Text numberOfLines={2} style={[type.label, { color: t.text }]}>{e.name}</Text>
          <VerdictChip verdict={e.verdict} />
          <Text numberOfLines={4} style={[type.caption, { color: t.muted, fontSize: 12.5, lineHeight: 17 }]}>{e.why}</Text>
        </View>
      )}
    </Pressable>
  );
}

/** Every game and task, linked to the peer-reviewed papers behind it. */
export default function ResearchHub() {
  const t = useTheme();
  const paperCount = Object.keys(PAPERS).length;
  return (
    <Screen title="" width="lobby">
      <Stack.Screen options={{ title: 'The evidence' }} />
      <View style={{ gap: 6 }}>
        <Overline color={t.lavender}>The evidence</Overline>
        <Text accessibilityRole="header" style={[type.title, { color: t.text }]}>
          Don’t take our word for it.
        </Text>
        <Text style={[type.body, { color: t.muted }]}>
          Every game and tool in Luminary is linked to the peer-reviewed research behind it: {paperCount} papers, each checked against PubMed or
          the publisher. Where the evidence is mixed, we say so.
        </Text>
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 6 }} accessibilityLabel="Evidence ratings">
        {(Object.keys(VERDICTS) as Verdict[]).map((v) => (
          <View key={v} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: VERDICT_COLOR[v] }} />
            <Text style={[type.caption, { color: t.textSoft }]}>{VERDICTS[v].label}</Text>
          </View>
        ))}
      </View>

      {GROUPS.map((g) => (
        <Shelf key={g.kind} title={g.title} items={EVIDENCE.filter((e) => e.kind === g.kind)} keyOf={(e) => e.id} itemWidth={200} render={(e, w) => <EvidenceTile e={e} width={w} />} />
      ))}

      <MoreDoor title="How to read the evidence" summary="What each rating means, and how science earns trust: peer review, trials, meta-analyses and the journals.">
      <View style={{ backgroundColor: t.surface, borderRadius: radii.panel, borderWidth: 1, borderColor: t.border, padding: 16, gap: 10 }}>
        <Overline>How to read the ratings</Overline>
        {(Object.keys(VERDICTS) as Verdict[]).map((v) => (
          <View key={v} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: VERDICT_COLOR[v], marginTop: 5 }} />
            <Text style={[type.caption, { color: t.text, flex: 1 }]}>
              <Text style={{ color: VERDICT_COLOR[v] }}>{VERDICTS[v].label}.</Text> {VERDICTS[v].explain}
            </Text>
          </View>
        ))}
      </View>

      <View style={{ backgroundColor: t.surface, borderRadius: radii.panel, borderWidth: 1, borderColor: t.border, padding: 16, gap: 10 }}>
        <Overline>How science earns trust</Overline>
        {[
          ['Peer review', 'Before a paper is published, independent experts in the field check its methods and conclusions. Every paper here passed that test.'],
          ['Randomised controlled trial', 'People are assigned to train or not by chance, like a coin toss. It is the fairest way to show that something causes a change, rather than just going with it.'],
          ['Meta-analysis', 'The results of many studies pooled into one answer, so no single lucky study can mislead. It sits at the top of the evidence ladder.'],
          ['The journals', 'Some names carry special weight. The Lancet, published in London since 1823, and JAMA, since 1883, are among the most respected medical journals in the world. Each paper card tells you who published it and why that counts.'],
        ].map(([h, b]) => (
          <Text key={h} style={[type.caption, { color: t.text }]}>
            <Text style={{ color: t.lavender }}>{h}.</Text> {b}
          </Text>
        ))}
      </View>

      </MoreDoor>

      <QuoteCard id="cajal" />

      <Text style={[type.caption, { color: t.muted }]}>
        Luminary is a training app, not a medical device. Nothing here diagnoses or treats a condition. Talk to your GP about your own health.
      </Text>
    </Screen>
  );
}
