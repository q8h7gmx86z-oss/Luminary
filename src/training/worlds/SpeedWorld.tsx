// Speed Match's visual world: "The Signal Lens". A precision instrument: each symbol lands in a lit
// lens, and a fine ring around it shows the response window draining away.
//
// Every symbol has its own shape, so no answer ever depends on colour alone.

import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Defs, G, Path, Polygon, RadialGradient, Rect, Stop } from 'react-native-svg';

const star = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 17 : 40;
    const a = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(52 + r * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
})();

/** Ten symbols, each a distinct shape. Colour adds richness but is never the only difference. */
export const SPEED_SYMBOLS: { name: string; color: string; draw: (fill: string) => React.ReactNode }[] = [
  { name: 'circle', color: '#4F8CFF', draw: (c) => <Circle cx={50} cy={50} r={34} fill={c} /> },
  { name: 'triangle', color: '#F2A65A', draw: (c) => <Polygon points="50,12 90,84 10,84" fill={c} /> },
  { name: 'square', color: '#2DB6A3', draw: (c) => <Rect x={18} y={18} width={64} height={64} rx={8} fill={c} /> },
  { name: 'star', color: '#E8BD72', draw: (c) => <Polygon points={star} fill={c} /> },
  { name: 'diamond', color: '#A995FF', draw: (c) => <Polygon points="50,8 90,50 50,92 10,50" fill={c} /> },
  { name: 'cross', color: '#FF7D6B', draw: (c) => <Path d="M38 12h24v26h26v24H62v26H38V62H12V38h26z" fill={c} /> },
  { name: 'hexagon', color: '#6FD3FF', draw: (c) => <Polygon points="50,10 85,30 85,70 50,90 15,70 15,30" fill={c} /> },
  { name: 'ring', color: '#E58BD0', draw: (c) => <Circle cx={50} cy={50} r={29} fill="none" stroke={c} strokeWidth={14} /> },
  { name: 'crescent', color: '#F1F0FA', draw: (c) => <Path d="M62 12a38 38 0 1 0 0 76a30 30 0 1 1 0-76z" fill={c} /> },
  { name: 'arrow', color: '#A6D96A', draw: (c) => <Polygon points="16,18 58,18 88,50 58,82 16,82 46,50" fill={c} /> },
];

/**
 * The lens. `window` is the share of the response window still left (1 to 0), or undefined when untimed.
 * `state` tints the rim after an answer.
 */
export function SignalLens({
  symbol,
  window,
  state,
  size = 240,
}: {
  symbol: number;
  window?: number;
  state: 'idle' | 'right' | 'wrong';
  size?: number;
}) {
  const s = SPEED_SYMBOLS[symbol];
  const rim = state === 'right' ? '#4FD1A5' : state === 'wrong' ? '#FF8A80' : 'rgba(79,140,255,0.35)';
  const R = 112;
  const C = 2 * Math.PI * R;
  const left = window === undefined ? 1 : Math.max(0, Math.min(1, window));
  return (
    <View style={{ width: size, height: size }} accessible accessibilityLabel={`Symbol: ${s.name}`}>
      <Svg width={size} height={size} viewBox="0 0 240 240">
        <Defs>
          <RadialGradient id="lensGlow" cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor="#1C2A5C" stopOpacity={1} />
            <Stop offset="0.7" stopColor="#121937" stopOpacity={1} />
            <Stop offset="1" stopColor="#0B1020" stopOpacity={1} />
          </RadialGradient>
          <RadialGradient id="halo" cx="50%" cy="50%" r="50%">
            <Stop offset="0.55" stopColor="#4F8CFF" stopOpacity={0.18} />
            <Stop offset="1" stopColor="#4F8CFF" stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Circle cx={120} cy={120} r={120} fill="url(#halo)" />
        {/* Instrument ticks */}
        <G>
          {Array.from({ length: 60 }, (_, i) => {
            const a = (i / 60) * 2 * Math.PI;
            const r1 = i % 5 ? 104 : 100;
            return (
              <Path
                key={i}
                d={`M${120 + r1 * Math.sin(a)} ${120 - r1 * Math.cos(a)}L${120 + 106 * Math.sin(a)} ${120 - 106 * Math.cos(a)}`}
                stroke="rgba(169,149,255,0.28)"
                strokeWidth={i % 5 ? 1 : 1.6}
              />
            );
          })}
        </G>
        <Circle cx={120} cy={120} r={96} fill="url(#lensGlow)" stroke={rim} strokeWidth={state === 'idle' ? 1.5 : 4} />
        {/* Response window: a fine ring that drains clockwise */}
        {window !== undefined ? (
          <Circle
            cx={120}
            cy={120}
            r={R}
            fill="none"
            stroke={left < 0.25 ? '#F2A65A' : '#4F8CFF'}
            strokeWidth={3}
            strokeLinecap="round"
            strokeDasharray={`${C * left} ${C}`}
            transform="rotate(-90 120 120)"
          />
        ) : null}
        <G transform="translate(70 70)">{s.draw(s.color)}</G>
      </Svg>
    </View>
  );
}
