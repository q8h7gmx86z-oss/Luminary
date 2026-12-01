// Hold It's visual world: "The Gate". An arrow inside a round gate. When the stop signal comes,
// the gate becomes a red octagon with a bar: a change of shape as well as colour.

import React from 'react';
import Svg, { Circle, Defs, Polygon, RadialGradient, Rect, Stop, Path } from 'react-native-svg';

const GO = '#4F8CFF';
const STOP = '#E2607A';

const octagon = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = (Math.PI / 4) * i + Math.PI / 8;
    pts.push(`${(110 + 96 * Math.cos(a)).toFixed(1)},${(110 + 96 * Math.sin(a)).toFixed(1)}`);
  }
  return pts.join(' ');
})();

export function Gate({ dir, stop, size = 220 }: { dir: 'left' | 'right' | null; stop: boolean; size?: number }) {
  const c = stop ? STOP : GO;
  const arrow = dir === 'left' ? 'M140 70L90 110L140 150' : 'M80 70L130 110L80 150';
  return (
    <Svg width={size} height={size} viewBox="0 0 220 220">
      <Defs>
        <RadialGradient id="gateFill" cx="50%" cy="45%" r="55%">
          <Stop offset="0" stopColor={dir ? c : '#171D38'} stopOpacity={dir ? 0.22 : 1} />
          <Stop offset="1" stopColor="#0B1020" stopOpacity={1} />
        </RadialGradient>
      </Defs>
      {stop && dir ? (
        <Polygon points={octagon} fill="url(#gateFill)" stroke={STOP} strokeWidth={5} />
      ) : (
        <Circle cx={110} cy={110} r={96} fill="url(#gateFill)" stroke={dir ? GO : 'rgba(146,152,179,0.3)'} strokeWidth={dir ? 3 : 1.5} />
      )}
      {dir ? (
        <Path d={arrow} fill="none" stroke={c} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" opacity={stop ? 0.35 : 1} />
      ) : (
        <Path d="M110 98v24M98 110h24" stroke="#9298B3" strokeWidth={3} strokeLinecap="round" />
      )}
      {stop && dir ? <Rect x={50} y={101} width={120} height={18} rx={6} fill="#FFFFFF" /> : null}
    </Svg>
  );
}
