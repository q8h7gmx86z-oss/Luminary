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
const STARS = scatter(220, 7, 400, 600);
const BRIGHT = scatter(9, 21, 400, 420);

/** A four-point glint for the brightest stars. */
const glint = (x: number, y: number, r: number) =>
  `M${x} ${y - r}L${x + r * 0.18} ${y - r * 0.18}L${x + r} ${y}L${x + r * 0.18} ${y + r * 0.18}L${x} ${y + r}L${x - r * 0.18} ${y + r * 0.18}L${x - r} ${y}L${x - r * 0.18} ${y - r * 0.18}Z`;

function Sky() {
  return (
    <>
      <Defs>
        <LinearGradient id="bdSky" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#04060F" />
          <Stop offset="0.35" stopColor="#0A1030" />
          <Stop offset="0.62" stopColor="#1A1F55" />
          <Stop offset="0.78" stopColor="#3A2F6E" />
          <Stop offset="0.86" stopColor="#5B3F72" />
          <Stop offset="1" stopColor="#0B1020" />
        </LinearGradient>
        <RadialGradient id="nebA" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#8F86FF" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#8F86FF" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="nebB" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#2DB6A3" stopOpacity={0.22} />
          <Stop offset="1" stopColor="#2DB6A3" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="nebC" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#E58BD0" stopOpacity={0.18} />
          <Stop offset="1" stopColor="#E58BD0" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="moonHalo" cx="50%" cy="50%" r="50%">
          <Stop offset="0.3" stopColor="#F1E6C8" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#F1E6C8" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="mist" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#8F86FF" stopOpacity={0} />
          <Stop offset="0.5" stopColor="#8F86FF" stopOpacity={0.16} />
          <Stop offset="1" stopColor="#8F86FF" stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id="dust" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#070A18" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#070A18" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="streak" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F1F0FA" stopOpacity={0} />
          <Stop offset="1" stopColor="#F1F0FA" stopOpacity={0.9} />
        </LinearGradient>
      </Defs>
      <Rect width={400} height={800} fill="url(#bdSky)" />
      {/* The Milky Way: layered clouds of colour along a diagonal */}
      <G transform="rotate(-32 200 320)">
        <Ellipse cx={200} cy={320} rx={360} ry={95} fill="url(#nebA)" />
        <Ellipse cx={120} cy={300} rx={170} ry={55} fill="url(#nebB)" />
        <Ellipse cx={290} cy={335} rx={160} ry={48} fill="url(#nebC)" />
        <Ellipse cx={220} cy={318} rx={240} ry={22} fill="url(#nebA)" />
        {/* Dark dust lane */}
        <Ellipse cx={210} cy={326} rx={170} ry={6} fill="url(#dust)" />
      </G>
      {STARS.map((st, i) => (
        <Circle key={i} cx={st.x} cy={st.y} r={st.r * 0.9} fill={i % 9 === 0 ? '#FFE6B8' : i % 7 === 0 ? '#BFD3FF' : '#F1F0FA'} opacity={st.o} />
      ))}
      {BRIGHT.map((b, i) => (
        <Path key={i} d={glint(b.x, b.y, 3 + b.r * 2)} fill="#F1F0FA" opacity={0.75} />
      ))}
      {/* A shooting star */}
      <Path d="M48 118L132 150" stroke="url(#streak)" strokeWidth={1.4} strokeLinecap="round" />
      {/* The moon, with its halo */}
      <Circle cx={318} cy={96} r={58} fill="url(#moonHalo)" />
      <Path d="M326 72a26 26 0 1 0 0 48a20 20 0 1 1 0-48z" fill="#F1E6C8" />
      {/* Ridges, far to near, with mist between */}
      <Path d="M0 600 C40 586 70 590 100 574 C140 552 170 570 205 556 C245 540 270 566 310 552 C350 538 380 548 400 540 V800 H0 Z" fill="#2A2A5E" opacity={0.85} />
      <Rect y={575} width={400} height={70} fill="url(#mist)" />
      <Path d="M0 650 C50 628 90 640 140 618 C190 596 230 630 280 612 C330 594 370 618 400 606 V800 H0 Z" fill="#1A1B45" />
      {/* An observatory on the middle ridge */}
      <Path d="M262 616 v-14 a12 12 0 0 1 24 0 v14 z" fill="#1A1B45" />
      <Rect x={273} y={589} width={3} height={8} fill="#E8BD72" opacity={0.8} />
      <Rect y={640} width={400} height={60} fill="url(#mist)" />
      <Path d="M0 712 C60 690 120 706 180 690 C250 672 320 708 400 684 V800 H0 Z" fill="#0B1020" />
    </>
  );
}

const LIGHTS = scatter(26, 3, 400, 1);

function Harbour() {
  return (
    <>
      <Defs>
        <LinearGradient id="bdDusk" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#050815" />
          <Stop offset="0.45" stopColor="#0D1B36" />
          <Stop offset="0.72" stopColor="#1C4050" />
          <Stop offset="0.9" stopColor="#6A5A55" />
          <Stop offset="1" stopColor="#B98A5A" />
        </LinearGradient>
        <LinearGradient id="bdSea" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#1A3D47" />
          <Stop offset="0.3" stopColor="#0F2632" />
          <Stop offset="1" stopColor="#060A16" />
        </LinearGradient>
        <RadialGradient id="cloudBody" cx="50%" cy="50%" r="50%">
          <Stop offset="0" stopColor="#1A2A4C" stopOpacity={0.9} />
          <Stop offset="0.7" stopColor="#1A2A4C" stopOpacity={0.5} />
          <Stop offset="1" stopColor="#1A2A4C" stopOpacity={0} />
        </RadialGradient>
        <RadialGradient id="cloudLit" cx="50%" cy="80%" r="60%">
          <Stop offset="0" stopColor="#C99A6A" stopOpacity={0.35} />
          <Stop offset="1" stopColor="#1C2A48" stopOpacity={0} />
        </RadialGradient>
        <LinearGradient id="beamCone" x1="0" y1="0" x2="1" y2="0">
          <Stop offset="0" stopColor="#F5E2B0" stopOpacity={0.4} />
          <Stop offset="1" stopColor="#F5E2B0" stopOpacity={0} />
        </LinearGradient>
        <LinearGradient id="moonPath" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#F1E6C8" stopOpacity={0.45} />
          <Stop offset="1" stopColor="#F1E6C8" stopOpacity={0} />
        </LinearGradient>
        <RadialGradient id="hMoon" cx="50%" cy="50%" r="50%">
          <Stop offset="0.3" stopColor="#F1E6C8" stopOpacity={0.3} />
          <Stop offset="1" stopColor="#F1E6C8" stopOpacity={0} />
        </RadialGradient>
      </Defs>
      <Rect width={400} height={520} fill="url(#bdDusk)" />
      {STARS.slice(0, 90).map((st, i) => (
        <Circle key={i} cx={st.x} cy={st.y * 0.55} r={st.r * 0.7} fill="#F1F0FA" opacity={st.o * 0.7} />
      ))}
      <Circle cx={300} cy={150} r={46} fill="url(#hMoon)" />
      <Circle cx={300} cy={150} r={15} fill="#F1E6C8" />
      {/* Long clouds, lit from below by the last of the sun */}
      {[
        [110, 330, 170, 16],
        [300, 372, 150, 12],
        [180, 412, 220, 10],
        [60, 448, 120, 7],
      ].map(([x, y, rx, ry], i) => (
        <G key={i}>
          <Ellipse cx={x} cy={y} rx={rx} ry={ry * 1.6} fill="url(#cloudBody)" />
          <Ellipse cx={x} cy={y + ry * 0.5} rx={rx * 0.9} ry={ry * 0.6} fill="url(#cloudLit)" />
        </G>
      ))}
      <Rect y={516} width={400} height={284} fill="url(#bdSea)" />
      {/* Far shore and town */}
      <Path d="M120 520 L160 510 L200 513 L240 504 L280 509 L320 502 L360 508 L400 505 V520 H120 Z" fill="#0A1A26" />
      {/* Headland and lighthouse */}
      <Path d="M0 470 C30 466 60 480 86 500 C104 512 126 518 150 520 H0 Z" fill="#081420" />
      <Path d="M44 470 L48 418 L58 418 L62 470 Z" fill="#0E1E2C" />
      <Rect x={46} y={410} width={14} height={10} rx={2} fill="#F5E2B0" />
      <Path d="M53 414 L400 352 L400 456 Z" fill="url(#beamCone)" opacity={0.8} />
      {LIGHTS.map((l, i) =>
        l.x > 130 ? (
          <G key={i}>
            <Circle cx={l.x} cy={509 + (i % 4)} r={1.1} fill="#E8BD72" opacity={0.9} />
            {[0, 1, 2].map((k) => (
              <Rect key={k} x={l.x - 1 + (k % 2)} y={524 + k * 9 + (i % 3) * 2} width={2 - k * 0.4} height={4} rx={1} fill="#E8BD72" opacity={0.35 - k * 0.09} />
            ))}
          </G>
        ) : null,
      )}
      {/* The moon's path across the water */}
      {Array.from({ length: 22 }, (_, k) => {
        const y = 524 + k * k * 0.55 + k * 4;
        const w = 6 + k * 2.2;
        return <Rect key={k} x={300 - w / 2 + ((k * 37) % 11) - 5} y={y} width={w} height={1.6 + k * 0.08} rx={1} fill="#F1E6C8" opacity={0.42 - k * 0.016} />;
      })}
      {[560, 610, 670, 740].map((y, i) => (
        <Path key={y} d={`M0 ${y} C100 ${y - 7} 300 ${y + 7} 400 ${y}`} stroke="#5FC9B9" strokeOpacity={0.07 + i * 0.025} strokeWidth={1} fill="none" />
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
