import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { ContentsChips, Section } from '@/components/contents';
import { Icon } from '@/components/Icon';
import { Body, Screen, Title } from '@/components/ui';
import { Settings, useStore } from '@/lib/store';
import { fonts, space, useTheme } from '@/lib/theme';
import { Goal, GOAL_NAMES } from '@/training/planner';

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
  label,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
}) {
  const t = useTheme();
  const row = useContext(RowContext);
  const chosen = options.find((o) => o.value === value)?.label ?? '';
  const report = row?.report;
  useEffect(() => report?.(label, chosen), [report, label, chosen]);
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel={label} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={String(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            style={{
              flexGrow: 1,
              minHeight: 40,
              paddingHorizontal: 12,
              borderRadius: 12,
              borderWidth: 2,
              alignItems: 'center',
              justifyContent: 'center',
              borderColor: on ? t.primary : t.border,
              backgroundColor: on ? t.soft : t.surface,
            }}
          >
            <Text style={{ color: t.text, fontWeight: on ? '800' : '600' }}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/** Lets the choices inside a row tell the row what is currently chosen. */
const RowContext = createContext<{ report: (label: string, chosen: string) => void } | null>(null);

/**
 * One setting on one line: its name and what it is set to now. Tap to open it: a line on why it
 * matters, and the choices. The choices stay mounted while closed, so the line is always current.
 */
function Row({ title, why, children }: { title: string; why: string; children: React.ReactNode }) {
  const t = useTheme();
  const [open, setOpen] = useState(false);
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const report = useCallback((label: string, value: string) => setChosen((c) => (c[label] === value ? c : { ...c, [label]: value })), []);
  const now = Object.values(chosen).join(' · ');
  return (
    <View style={{ borderBottomWidth: 1, borderBottomColor: t.hairline }}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        aria-expanded={open}
        accessibilityLabel={`${title}: ${now}`}
        accessibilityHint={open ? 'Closes this setting' : 'Opens this setting to change it'}
        onPress={() => setOpen((o) => !o)}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52, paddingVertical: 10 }}
      >
        {({ pressed }) => (
          <>
            <Text style={{ flex: 1, color: pressed ? t.gold : t.text, fontFamily: fonts.medium, fontSize: 15 }}>{title}</Text>
            <Text numberOfLines={1} style={{ maxWidth: '55%', color: t.gold, fontFamily: fonts.body, fontSize: 14, textAlign: 'right' }}>
              {now}
            </Text>
            <View style={{ transform: [{ rotate: open ? '-90deg' : '90deg' }] }}>
              <Icon name="arrow" size={14} color={t.textMuted} />
            </View>
          </>
        )}
      </Pressable>
      <RowContext.Provider value={{ report }}>
        <View style={{ display: open ? 'flex' : 'none', gap: 10, paddingBottom: 14 }}>
          <Text style={{ color: t.textSoft, fontFamily: fonts.body, fontSize: 13.5, lineHeight: 19 }}>{why}</Text>
          {children}
        </View>
      </RowContext.Provider>
    </View>
  );
}

/** Training preferences. Every brain trains differently; these let people set it up their way. */
export default function Preferences() {
  const { state, setSetting } = useStore();
  const s = state.settings;
  const set =
    <K extends keyof Settings>(k: K) =>
    (v: Settings[K]) =>
      setSetting(k, v);
  const soundValue = !s.sound ? 'off' : s.volume;

  return (
    <Screen contents="manual">
      <Title>Your training</Title>
      <Body muted>Set Luminary up the way your brain works best. Change anything, any time.</Body>
      <ContentsChips />

      <Section title="Your plan" heading style={{ gap: 0 }}>
        <Row
          title="Training goal"
          why="Your plan puts extra work into this area. Mixed lets Luminary target whichever skill has the most room to grow."
        >
          <Segmented<Goal>
            label="Training goal"
            value={s.goal}
            onChange={set('goal')}
            options={(Object.keys(GOAL_NAMES) as Goal[]).map((g) => ({ value: g, label: GOAL_NAMES[g] }))}
          />
        </Row>
  

        <Row title="Session length" why="Short sessions done often beat long ones done rarely. Pick what fits your day.">
          <Segmented<Settings['sessionMinutes']>
            label="Session length"
            value={s.sessionMinutes}
            onChange={set('sessionMinutes')}
            options={[3, 5, 10, 15].map((m) => ({ value: m as Settings['sessionMinutes'], label: `${m} min` }))}
          />
        </Row>
  

        <Row title="Challenge level" why="How quickly games get harder. Push moves you up sooner; steady gives you more time at each level.">
          <Segmented<Settings['challenge']>
            label="Challenge level"
            value={s.challenge}
            onChange={set('challenge')}
            options={[
              { value: 'steady', label: 'Steady' },
              { value: 'balanced', label: 'Balanced' },
              { value: 'push', label: 'Push me' },
            ]}
          />
        </Row>
  

        <Row
          title="Time pressure"
          why="Untimed removes answer deadlines and slows paced games. Good for learning a game, or on days when the clock gets in the way."
        >
          <Segmented<'timed' | 'untimed'>
            label="Time pressure"
            value={s.timed ? 'timed' : 'untimed'}
            onChange={(v) => setSetting('timed', v === 'timed')}
            options={[
              { value: 'timed', label: 'Timed' },
              { value: 'untimed', label: 'Untimed' },
            ]}
          />
        </Row>
  
      </Section>

      <Section title="Look and feel" heading style={{ gap: 0 }}>
        <Row
          title="Visuals"
          why="Minimal is a lower-stimulation mode. It turns off glows, count-ups and moving effects, so the screen stays calm and still."
        >
          <Segmented<Settings['visuals']>
            label="Visuals"
            value={s.visuals}
            onChange={set('visuals')}
            options={[
              { value: 'minimal', label: 'Minimal' },
              { value: 'standard', label: 'Standard' },
            ]}
          />
        </Row>
  

        <Row
          title="Contrast"
          why="High contrast makes secondary text brighter and borders stronger, so everything is easier to read. Text size follows the text size you set on your phone."
        >
          <Segmented<Settings['contrast']>
            label="Contrast"
            value={s.contrast}
            onChange={set('contrast')}
            options={[
              { value: 'standard', label: 'Standard' },
              { value: 'high', label: 'High contrast' },
            ]}
          />
        </Row>
  

        <Row
          title="Colour support"
          why="Adds a shape to every colour in Colour Clash and a stop sign to the stop light in Catch the Light, and switches to colours that stay distinct with the common kinds of colour blindness."
        >
          <Segmented<'on' | 'off'>
            label="Colour support"
            value={s.colourAssist ? 'on' : 'off'}
            onChange={(v) => setSetting('colourAssist', v === 'on')}
            options={[
              { value: 'off', label: 'Standard colours' },
              { value: 'on', label: 'Shapes and safe colours' },
            ]}
          />
        </Row>
  
      </Section>

      <Section title="Sound and touch" heading style={{ gap: 0 }}>
        <Row title="Sound" why="Gentle cues for right and wrong answers. Turn them down or off if they distract you.">
          <Segmented<'off' | 'gentle' | 'standard'>
            label="Sound"
            value={soundValue}
            onChange={(v) => {
              setSetting('sound', v !== 'off');
              if (v !== 'off') setSetting('volume', v);
            }}
            options={[
              { value: 'off', label: 'Off' },
              { value: 'gentle', label: 'Gentle' },
              { value: 'standard', label: 'Standard' },
            ]}
          />
        </Row>
  

        <Row title="Vibration" why="A light tap for right answers and a short buzz for wrong ones. Phones only.">
          <Segmented<'on' | 'off'>
            label="Vibration"
            value={s.vibration ? 'on' : 'off'}
            onChange={(v) => setSetting('vibration', v === 'on')}
            options={[
              { value: 'on', label: 'On' },
              { value: 'off', label: 'Off' },
            ]}
          />
        </Row>

        <Row title="Breaks between games" why="Adds a pause screen between games. Take as long as you like before the next one.">
          <Segmented<'on' | 'off'>
            label="Breaks between games"
            value={s.breaks ? 'on' : 'off'}
            onChange={(v) => setSetting('breaks', v === 'on')}
            options={[
              { value: 'off', label: 'Straight through' },
              { value: 'on', label: 'Pause between games' },
            ]}
          />
        </Row>
  
      </Section>

      <Section title="Aura" heading style={{ gap: 0 }}>
        <Row
          title="Aura"
          why="Aura, your companion, explains each session and what your results mean. In games, it reacts quietly to right and wrong answers. Choose guidance only if any movement beside a game distracts you."
        >
          <Segmented<Settings['aura']>
            label="Aura"
            value={s.aura ?? 'full'}
            onChange={set('aura')}
            options={[
              { value: 'full', label: 'Guidance and reactions' },
              { value: 'guide', label: 'Guidance only' },
              { value: 'off', label: 'Off' },
            ]}
          />
        </Row>
  

        <Row
          title="Talk to Aura"
          why="Ask Aura questions and hear her answers in the Emma voice on your phone. Your question and a short training summary go to Aura's server to be answered; nothing is stored there."
        >
          <Segmented<'on' | 'off'>
            label="Talk to Aura"
            value={s.auraChat ? 'on' : 'off'}
            onChange={(v) => setSetting('auraChat', v === 'on')}
            options={[
              { value: 'off', label: 'Off' },
              { value: 'on', label: 'On' },
            ]}
          />
          <Segmented<'on' | 'off'>
            label="Aura's voice"
            value={s.auraVoice ? 'on' : 'off'}
            onChange={(v) => setSetting('auraVoice', v === 'on')}
            options={[
              { value: 'on', label: 'Read answers aloud' },
              { value: 'off', label: 'Text only' },
            ]}
          />
        </Row>
  
      </Section>
    </Screen>
  );
}
