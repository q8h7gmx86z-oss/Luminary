import React, { createContext, useContext } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import type { GameId } from '../engine';
import { useStore } from '@/lib/store';

/** Painted backgrounds, one per game. The centre of each is kept dark so stimuli stay easy to see. */
export const WORLD_ART: Record<GameId, number> = {
  speed: require('../../../assets/worlds/speed.jpg'),
  grid: require('../../../assets/worlds/grid.jpg'),
  echo: require('../../../assets/worlds/echo.jpg'),
  nback: require('../../../assets/worlds/nback.jpg'),
  catch: require('../../../assets/worlds/catch.jpg'),
  hold: require('../../../assets/worlds/hold.jpg'),
  clash: require('../../../assets/worlds/clash.jpg'),
  switch: require('../../../assets/worlds/switch.jpg'),
  words: require('../../../assets/worlds/words.jpg'),
  sequence: require('../../../assets/worlds/sequence.jpg'),
  search: require('../../../assets/worlds/search.jpg'),
  tower: require('../../../assets/worlds/tower.jpg'),
};

/**
 * Which game's world to paint behind GameFrame. Provided by the training screens only,
 * never by the Benchmark, so baseline testing conditions stay plain and fixed.
 */
/** Games where colour or clutter in the scene could compete with the task itself: paint them fainter. */
const QUIET: GameId[] = ['clash', 'search'];

export const WorldContext = createContext<GameId | null>(null);

export function WorldArt() {
  const id = useContext(WorldContext);
  const calm = useStore().state.settings.visuals === 'minimal';
  if (!id) return null;
  return (
    <View pointerEvents='none' style={StyleSheet.absoluteFill}>
      <Image
        source={WORLD_ART[id]}
        resizeMode='cover'
        style={[StyleSheet.absoluteFill, { opacity: calm ? 0.35 : QUIET.includes(id) ? 0.5 : 0.9 }]}
        accessibilityElementsHidden
        importantForAccessibility='no-hide-descendants'
      />
      {/* Soft navy wash at top and bottom keeps the title and buttons readable. */}
      <View
        style={[
          styles.wash,
          { top: 0, height: 140, backgroundColor: 'rgba(8,16,46,0.45)' },
        ]}
      />
      <View
        style={[
          styles.wash,
          { bottom: 0, height: 160, backgroundColor: 'rgba(8,16,46,0.35)' },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wash: { position: 'absolute', left: 0, right: 0 },
});
