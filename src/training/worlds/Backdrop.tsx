// Still, atmospheric backgrounds that give each game a sense of place. Drawn in SVG so they are
// sharp on every screen and weigh almost nothing. In minimal visuals mode they are dimmed right down.
//
// They sit behind the play area and never carry information the game needs.

import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, Ellipse, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

export type BackdropKind = 'sky' | 'harbour';

/** A fixed pseudo-random scatter, so the stars sit in the same places every time. */
function scatter(n: number, seed: number, w: number, h: number) {
  let x = seed;
  const rnd = () => ((x = (x * 9301 + 49297) % 233280) / 233280);
  return Array.from({ length: n }, () => ({ x: rnd() * w, y: rnd() * h, r: 0.4 + rnd() * 1.3, o: 0.25 + rnd() * 0.6 }));
}
const STARS = scatter(140, 7, 400, 560);

function Sky() {
  return (
    <>
      <Defs>
        <LinearGradient id="bdSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#070A18" />
          <Stop offset="0.55" stopColor="#111A44" />
          <Stop offset="0.8" stopColor="#1E2459" />
          <Stop offset="1" stopColor="#0B1020" />
        </LinearGradient>
        <RadialGradient id="bdBand" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#8F86FF" stopOpacity={0.22} />
          <Stop offset="1" stopColor="#8F86FF" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="bdGlow" cx="50%" cy="100%" r="60%">
          <Stop offset="0" stopColor="#E8BD72" stopOpacity={0.16} />
          <Stop offset="1" stopColor="#E8BD72" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={400} height={800} fill="url(#bdSky)" />
      {/* The Milky Way: a soft diagonal band */}
      <G transform="rotate(-28 200 300)">
        <Ellipse cx={200} cy={300} rx={340} ry={70} fill="url(#bdBand)" />
        <Ellipse cx={230} cy={290} rx={200} ry={28} fill="url(#bdBand)" />
      </G>
      {STARS.map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#F1F0FA" opacity={s.o} />
      ))}
      <Rect y={560} width={400} height={240} fill="url(#bdGlow)" />
      {/* Distant hills, then the near ridge */}
      <Path d="M0 690 C60 660 110 672 160 652 C220 628 270 664 320 646 C360 632 385 640 400 636 V800 H0 Z" fill="#141B3D" />
      <Path d="M0 730 C70 708 130 726 190 712 C260 696 320 728 400 706 V800 H0 Z" fill="#0B1020" />
    </>
  );
}

const LIGHTS = scatter(18, 3, 400, 1);

function Harbour() {
  return (
    <>
      <Defs>
        <LinearGradient id="bdDusk" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#060A16" />
          <Stop offset="0.5" stopColor="#0E1C33" />
          <Stop offset="0.62" stopColor="#163A46" />
        </LinearGradient>
        <LinearGradient id="bdSea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#0F2E38" />
          <Stop offset="1" stopColor="#070C18" />
        </LinearGradient>
        <RadialGradient id="bdHaze" cx="50%" cy="62%" r="45%">
          <Stop offset="0" stopColor="#2DB6A3" stopOpacity={0.2} />
          <Stop offset="1" stopColor="#2DB6A3" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={400} height={500} fill="url(#bdDusk)" />
      {STARS.slice(0, 60).map((s, i) => (
        <Circle key={i} cx={s.x} cy={s.y * 0.75} r={s.r * 0.8} fill="#F1F0FA" opacity={s.o * 0.6} />
      ))}
      <Rect y={496} width={400} height={304} fill="url(#bdSea)" />
      <Rect width={400} height={800} fill="url(#bdHaze)" />
      {/* Far shore with a few harbour lights and their reflections */}
      <Path d="M0 500 L40 492 L70 494 L110 486 L150 490 L200 484 L250 489 L300 485 L350 491 L400 488 V500 H0 Z" fill="#081521" />
      {LIGHTS.map((l, i) => (
        <G key={i}>
          <Circle cx={l.x} cy={489 + (i % 3)} r={1.2} fill="#E8BD72" opacity={0.85} />
          <Rect x={l.x - 0.6} y={502} width={1.2} height={10 + (i % 4) * 6} fill="#E8BD72" opacity={0.25} />
        </G>
      ))}
      {/* Gentle swell lines */}
      {[540, 590, 650, 720].map((y, i) => (
        <Path key={y} d={`M0 ${y} C100 ${y - 6} 300 ${y + 6} 400 ${y}`} stroke="#2DB6A3" strokeOpacity={0.08 + i * 0.02} strokeWidth={1} fill="none" />
      ))}
    </>
  );
}

export function Backdrop({ kind, dim }: { kind: BackdropKind; dim?: boolean }) {
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { opacity: dim ? 0.25 : 1 }]}>
      <Svg width="100%" height="100%" viewBox="0 0 400 800" preserveAspectRatio="xMidYMid slice">
        {kind === 'sky' ? <Sky /> : <Harbour />}
      </Svg>
    </View>
  );
}
