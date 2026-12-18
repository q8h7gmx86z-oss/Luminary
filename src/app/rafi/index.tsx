import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import React from 'react';
import { Pressable, Text, View } from 'react-native';

import { Section } from '@/components/contents';
import { Shelf } from '@/components/lobby';
import { Body, Card, Heading, Screen } from '@/components/ui';
import { FACTORS, recordFor, Stage, STAGES, Status, STATUS } from '@/content/rafi';
import { GOLD, NAVY } from '@/lib/brand';
import { useStore } from '@/lib/store';
import { radii, useTheme } from '@/lib/theme';


const READS: { id: string; title: string }[] = [
  { id: 'brain-health', title: '45% of dementia risk: what that figure means' },
  { id: 'habits-together', title: 'Why you train more than one thing' },
  { id: 'speed-first', title: 'Why every workout starts with speed' },
];

export function StatusPill({ status }: { status: Status }) {
  const t = useTheme();
  const bg = status === 'done' ? t.good : status === 'working' ? GOLD : t.soft;
  const fg = status === 'todo' ? t.text : status === 'working' ? NAVY : '#FFFFFF';
  return (
    <View style={{ backgroundColor: bg, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 }}>
      <Text style={{ color: fg, fontFamily: 'Inter_500Medium', fontSize: 12 }}>{STATUS[status].short}</Text>
    </View>
  );
}

const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

/** Brain health and dementia prevention, named for Rafi. */
export default function RafiProgramme() {
  const t = useTheme();
  const { state } = useStore();
  const records = FACTORS.map((f) => recordFor(f.id, state.rafiPlan, state.rafi));
  const count = (s: Status) => records.filter((r) => r.status === s).length;
  const done = count('done');
  const working = count('working');

  return (
    <Screen>
      <View style={{ backgroundColor: NAVY, borderRadius: 22, padding: 22, gap: 10 }}>
        <Text style={{ color: GOLD, fontFamily: 'Inter_500Medium', letterSpacing: 1, fontSize: 12 }}>THE RAFI PROGRAMME</Text>
        <Text style={{ color: '#F3EFE8', fontSize: 28, fontFamily: 'CormorantGaramond_600SemiBold' }}>Protect your brain for life</Text>
        <Text style={{ color: '#D7DCF5', fontSize: 16, lineHeight: 23 }}>
          The 2024 Lancet Commission found 14 things that can be changed, linked between them to about 45% of dementia cases worldwide. This
          is your action plan for every one.
        </Text>
        <Text style={{ color: GOLD, fontStyle: 'italic', fontSize: 14 }}>Named for Rafi, 1947–2025</Text>
      </View>

      <Section title="Read this first" fold summary="What the 45% means, and what this plan is and is not">
        <Card>
          <Body>
            The 45% is a population estimate. It means that if all 14 factors disappeared worldwide, about 45% of cases might be prevented or
            delayed. It is not your personal risk, and it does not mean any one person can cut their own risk by 45%.
          </Body>
          <Body>
            This plan is a record of what you are doing, not a risk score. Marking something as in place does not change a number about you,
            because nobody can measure individual risk that way. What the evidence does say is that acting on these factors lowers risk across
            large groups of people, and it is never too early or too late to start.
          </Body>
        </Card>
      </Section>

      <Section title="Your plan">
        <Card>
          <Heading>Your plan</Heading>
          <Body muted>
            {done} in place · {working} in progress · {FACTORS.length - done - working} not started
          </Body>
          <View style={{ height: 10, borderRadius: 5, backgroundColor: t.soft, flexDirection: 'row', overflow: 'hidden' }}>
            <View style={{ backgroundColor: t.good, width: `${(done / FACTORS.length) * 100}%` }} />
            <View style={{ backgroundColor: GOLD, width: `${(working / FACTORS.length) * 100}%` }} />
          </View>
        </Card>
      </Section>

      {(Object.keys(STAGES) as Stage[]).map((stage) => (
        <Section key={stage} title={STAGES[stage].name}>
          <Heading>{STAGES[stage].name}</Heading>
          <Body muted>{STAGES[stage].note}</Body>
          <Shelf
            title={plural(FACTORS.filter((f) => f.stage === stage).length, 'factor')}
            name={STAGES[stage].name}
            items={FACTORS.filter((f) => f.stage === stage)}
            keyOf={(f) => f.id}
            itemWidth={170}
            render={(f, w) => {
              const r = recordFor(f.id, state.rafiPlan, state.rafi);
              return (
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`${f.action}. ${STATUS[r.status].label}. Linked to ${f.share}% of cases worldwide.`}
                  onPress={() => router.push(`/rafi/${f.id}`)}
                  style={({ pressed }) => ({ width: w, minHeight: 142, gap: 6, padding: 12, borderRadius: radii.card, borderWidth: 1, borderColor: pressed ? t.gold : t.border, backgroundColor: t.surface })}
                >
                  <Text numberOfLines={3} style={{ color: t.text, fontFamily: 'Inter_500Medium', fontSize: 15, lineHeight: 20 }}>{f.action}</Text>
                  <Text style={{ color: t.muted, fontSize: 12.5, flex: 1 }}>
                    {f.factor} · {f.share}% of cases
                    {r.log.length ? ` · ${r.log.length} note${r.log.length === 1 ? '' : 's'}` : ''}
                  </Text>
                  <View style={{ alignSelf: 'flex-start' }}>
                    <StatusPill status={r.status} />
                  </View>
                </Pressable>
              );
            }}
          />
        </Section>
      ))}

      <Section title="Where your training fits">
        <Card>
          <Heading>Where your training fits</Heading>
          <Body>
            Brain training is one lever, not the whole plan. In the ACTIVE trial, people who did speed training had a 29% lower dementia risk
            ten years later. In the FINGER trial, combining exercise, diet, brain training and heart checks protected thinking skills over two
            years.
          </Body>
          <Body>Your daily workout covers the training. The plan above covers the rest. Do both.</Body>
        </Card>
      </Section>

      <Section title="The science">
        <Card>
          <Heading>The science</Heading>
          {READS.map((r) => (
            <Pressable key={r.id} accessibilityRole="link" onPress={() => router.push(`/article/${r.id}`)} hitSlop={6}>
              <Text style={{ color: t.primary, fontFamily: 'Inter_500Medium', fontSize: 16, paddingVertical: 4 }}>{r.title} →</Text>
            </Pressable>
          ))}
          <Pressable accessibilityRole="link" onPress={() => Linking.openURL('https://doi.org/10.1016/S0140-6736(24)01296-0')}>
            <Text style={{ color: t.muted, textDecorationLine: 'underline', fontSize: 14 }}>
              Livingston et al. 2024, Lancet Commission on dementia
            </Text>
          </Pressable>
        </Card>
      </Section>
    </Screen>
  );
}
