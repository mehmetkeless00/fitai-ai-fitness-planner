import { useEffect, useRef, useState } from 'react';
import { View, Pressable, AccessibilityInfo, useColorScheme } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { getExerciseAnimation, getAnimationFrame, ANIMATION_WIDTH, ANIMATION_HEIGHT } from '@fitflow/core';

const FRAME_MS = 1000 / 30;

const SHARED = {
  skin: '#E3A985',
  skinShade: '#C98A66',
  hair: '#3B2A22',
  muscle: '#14C06A',
  sock: '#F4F4F2',
  sole: '#FFFFFF',
};
const LIGHT = {
  ...SHARED,
  background: '#F0EFEA',
  outline: '#4A2F25',
  shirt: '#5F7396',
  shirtShade: '#4B5D7E',
  shorts: '#2B3040',
  shortsShade: '#222634',
  shoe: '#23262F',
  equipment: '#3A3F4B',
  equipmentLight: '#5A6070',
  metal: '#8A909C',
  pad: '#4A5060',
  floor: '#DEDCD3',
};
const DARK = {
  ...SHARED,
  background: '#1B2536',
  outline: '#111827',
  shirt: '#7D92B8',
  shirtShade: '#647899',
  shorts: '#46536E',
  shortsShade: '#3A465E',
  shoe: '#D8DEE9',
  equipment: '#5B6880',
  equipmentLight: '#7C8AA3',
  metal: '#A9B4C6',
  pad: '#46536B',
  floor: '#243047',
};

export default function ExerciseAnimation({ name, labels }) {
  const animation = getExerciseAnimation(name);
  const colors = useColorScheme() === 'dark' ? DARK : LIGHT;
  const timeRef = useRef(0);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const duration = animation?.duration;

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduced) => {
        if (mounted) setPlaying(!reduced);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!playing || !duration) return undefined;
    let raf;
    let last = null;
    const tick = (now) => {
      if (last === null) last = now;
      if (now - last >= FRAME_MS) {
        timeRef.current = (timeRef.current + (now - last) / duration) % 1;
        last = now;
        setT(timeRef.current);
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, duration]);

  if (!animation) return null;

  return (
    <View
      className="rounded-[20px] overflow-hidden"
      style={{ aspectRatio: ANIMATION_WIDTH / ANIMATION_HEIGHT, backgroundColor: colors.background }}
    >
      <View
        style={{ flex: 1 }}
        accessible
        accessibilityRole="image"
        accessibilityLabel={labels.animationLabel.replace('{name}', name)}
      >
        <Svg width="100%" height="100%" viewBox={`0 0 ${ANIMATION_WIDTH} ${ANIMATION_HEIGHT}`}>
          {getAnimationFrame(animation, t).map(({ role, d }, i) => (
            <Path
              key={i}
              d={d}
              fill={colors[role]}
              fillOpacity={role === 'muscle' ? 0.85 : 1}
              stroke={role === 'outline' ? colors.outline : 'none'}
              strokeWidth={1.5}
              strokeLinejoin="round"
            />
          ))}
        </Svg>
      </View>
      <Pressable
        onPress={() => setPlaying((p) => !p)}
        className="absolute bottom-0 left-0 items-center justify-center active:opacity-60"
        style={{ width: 44, height: 44 }}
        accessibilityRole="button"
        accessibilityLabel={playing ? labels.pauseAnimation : labels.playAnimation}
      >
        <Ionicons name={playing ? 'pause' : 'play'} size={18} color={colors.metal} />
      </Pressable>
    </View>
  );
}
