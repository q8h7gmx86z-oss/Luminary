// Small, quick motion shared by the game worlds. Built on React Native's Animated with the native
// driver, so it runs smoothly and never delays when a stimulus is shown: the item is visible from
// the first frame and only settles into place. Reduced motion turns it off.

import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';

/** Settles its child with a short scale when `trigger` changes. Visible from the first frame. */
export function Settle({ trigger, off, children }: { trigger: unknown; off?: boolean; children: React.ReactNode }) {
  const v = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (off) return;
    v.setValue(1.08);
    Animated.timing(v, { toValue: 1, duration: 180, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  }, [trigger, off, v]);
  return <Animated.View style={{ transform: [{ scale: v }] }}>{children}</Animated.View>;
}

/** A ring that expands and fades from the centre: the reward moment on a right answer. */
export function Burst({ trigger, color, size, off }: { trigger: number; color: string; size: number; off?: boolean }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (off || trigger === 0) return;
    v.setValue(0);
    Animated.timing(v, { toValue: 1, duration: 520, easing: Easing.out(Easing.quad), useNativeDriver: true }).start();
  }, [trigger, off, v]);
  if (off) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center' }]}>
      <Animated.View
        style={{
          width: size,
          height: size,
          borderRadius: size / 2,
          borderWidth: 3,
          borderColor: color,
          opacity: v.interpolate({ inputRange: [0, 0.15, 1], outputRange: [0, 0.9, 0] }),
          transform: [{ scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.7, 1.35] }) }],
        }}
      />
    </View>
  );
}
