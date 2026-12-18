import React from 'react';
import { Text, View } from 'react-native';

import { DoorGrid } from '@/components/lobby';
import { Overline, Screen } from '@/components/ui';
import { useStore } from '@/lib/store';
import { type, useTheme } from '@/lib/theme';
import { MembershipCard } from '@/plus/MembershipCard';

/** Everything personal in one place: your lab, your log, your settings. */
export default function You() {
  const t = useTheme();
  const { state } = useStore();
  const experiments = state.lab?.length ?? 0;
  return (
    <Screen width="lobby">
      <View style={{ gap: 6 }}>
        <Overline>Your training, your way</Overline>
        <Text accessibilityRole="header" style={[type.title, { color: t.text }]}>
          Set Luminary to you.
        </Text>
        <Text style={[type.body, { color: t.muted }]}>Your experiments, your daily log, and how Luminary trains you.</Text>
      </View>

      <DoorGrid
        doors={[
          { label: 'Training preferences', icon: 'sliders', description: 'Goal, session length, challenge, untimed mode, comfort and sound.', href: '/preferences' },
          {
            label: 'Personal Lab',
            icon: 'bulb',
            note: experiments ? `${experiments} run` : undefined,
            description: 'Run a fair test of what sharpens you, such as coffee or a walk.',
            href: '/lab',
          },
          { label: 'Daily log', icon: 'moon', description: 'Sleep, mood and movement, kept on this device.', href: '/movement' },
          { label: 'Settings and privacy', icon: 'info', description: 'Backup, age, privacy, support services and deleting your data.', href: '/settings' },
        ]}
      />

      <MembershipCard />


      <View style={{ alignItems: 'center', gap: 4, paddingVertical: 8 }}>
        <Text style={{ color: t.text, fontSize: 15, fontStyle: 'italic' }}>In loving memory of Rafi</Text>
        <Text style={[type.caption, { color: t.muted }]}>Rafaela, 1947–2025</Text>
      </View>
    </Screen>
  );
}
