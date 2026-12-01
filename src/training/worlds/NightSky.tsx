// Star Tracker's visual world: "The Night Sky". Eight places around a dark sky dial, each a faint
// star. The tracked star lands on one of them, bright and gold. Same eight places as the old 3x3
// board, laid on a circle so the eyes rest on the moon at the centre.

import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

/** Board cell (3x3 without the centre) to angle in degrees, clockwise from the right. */
const ANGLE: Record<number, number> = { 0: -135, 1: -90, 2: -45, 5: 0, 8: 45, 7: 90, 6: 135, 3: 180 };

const sparkle = (r: number) => `M0 ${-r}C${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r} 0C${r * 0.12} ${r * 0.12} ${r * 0.12} ${r * 0.12} 0 ${r}C${-r * 0.12} ${r * 0.12} ${-r * 0.12} ${r * 0.12} ${-r} 0C${-r * 0.12} ${-r * 0.12} ${-r * 0.12} ${-r * 0.12} 0 ${-r}Z`;

export function NightSky({ cell, tone, size = 300 }: { cell: number | null; tone: 'idle' | 'good' | 'bad'; size?: number }) {
  const rim = tone === 'good' ? '#4FD1A5' : tone === 'bad' ? '#FF8A80' : 'rgba(102,114,255,0.35)';
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 300 300">
        <Defs>
          <RadialGradient id="sky" cx="50%" cy="45%" r="55%">
            <Stop offset="0" stopColor="#1B2350" />
            <Stop offset="1" stopColor="#0B1020" />
          </RadialGradient>
          <RadialGradient id="starGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#E8BD72" stopOpacity={0.55} />
            <Stop offset="1" stopColor="#E8BD72" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={150} cy={150} r={146} fill="url(#sky)" stroke={rim} strokeWidth={tone === 'idle' ? 1.2 : 3} />
        {/* Background dust */}
        {[[60, 90], [230, 70], [250, 200], [80, 230], [120, 40], [200, 260], [40, 160], [270, 130], [170, 110], [110, 190]].map(([x, y], i) => (
          <Circle key={i} cx={x} cy={y} r={0.9} fill="#9298B3" opacity={0.5} />
        ))}
        <Circle cx={150} cy={150} r={102} fill="none" stroke="rgba(102,114,255,0.18)" strokeWidth={1} strokeDasharray="2 6" />
        {/* The moon at the centre: a resting point for the eyes */}
        <Path d="M156 136a16 16 0 1 0 0 28a12 12 0 1 1 0-28z" fill="#9298B3" opacity={0.55} />
        {Object.entries(ANGLE).map(([c, a]) => {
          const x = 150 + 102 * Math.cos((a * Math.PI) / 180);
          const y = 150 + 102 * Math.sin((a * Math.PI) / 180);
          const on = cell === Number(c);
          return (
            <G key={c} transform={`translate(${x} ${y})`}>
              {on ? (
                <>
                  <Circle r={34} fill="url(#starGlow)" />
                  <Path d={sparkle(26)} fill="#E8BD72" />
                  <Circle r={4} fill="#FFF6E0" />
                </>
              ) : (
                <>
                  <Circle r={18} fill="rgba(23,29,56,0.9)" stroke="rgba(146,152,179,0.25)" strokeWidth={1} />
                  <Path d={sparkle(5)} fill="#9298B3" opacity={0.6} />
                </>
              )}
            </G>
          );
        })}
      </Svg>
    </View>
  );
}
