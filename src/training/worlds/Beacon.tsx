// Catch the Light's visual world: "The Beacon". A lamp in the dark with fine guide rings.
// The stop light always carries a bar across it, so it never relies on colour alone;
// at look-alike levels the bar is thinner, which keeps it hard without making it colour-only.

import React from 'react';
import Svg, { Circle, Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

export function Beacon({ color, lit, stop, thinBar, glow = true, size = 260 }: { color: string; lit: boolean; stop: boolean; thinBar?: boolean; glow?: boolean; size?: number }) {
  const bar = thinBar ? 14 : 34;
  return (
    <Svg width={size} height={size} viewBox="0 0 260 260">
      <Defs>
        <RadialGradient id="lamp" cx="45%" cy="40%" r="60%">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={lit ? 0.55 : 0.04} />
          <Stop offset="0.35" stopColor={color} stopOpacity={1} />
          <Stop offset="1" stopColor={color} stopOpacity={lit ? 0.85 : 1} />
        </RadialGradient>
        <RadialGradient id="beam" cx="50%" cy="50%" r="50%">
          <Stop offset="0.6" stopColor={color} stopOpacity={lit ? 0.35 : 0} />
          <Stop offset="1" stopColor={color} stopOpacity={0} />
        </RadialGradient>
      </Defs>
      {glow ? <Circle cx={130} cy={130} r={130} fill="url(#beam)" /> : null}
      {[124, 114].map((r) => (
        <Circle key={r} cx={130} cy={130} r={r} fill="none" stroke="rgba(45,182,163,0.22)" strokeWidth={1} strokeDasharray={r === 124 ? '1 7' : undefined} />
      ))}
      <Circle cx={130} cy={130} r={100} fill="url(#lamp)" stroke={lit ? color : 'rgba(146,152,179,0.3)'} strokeWidth={lit ? 3 : 1.5} />
      {lit && stop ? <Rect x={66} y={130 - bar / 2} width={128} height={bar} rx={bar / 3} fill="#FFFFFF" /> : null}
    </Svg>
  );
}
