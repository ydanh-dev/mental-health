import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import type { IllustrationName } from '../assets/illustrations';
import { useTheme } from '../styles/design_tokens';
import { Illustration } from './illustration';

type AnimatedIllustrationProps = {
  height: number;
  label: string;
  name: IllustrationName;
};

const FLOAT = 5;
const HALF_CYCLE = 2600;
const ease = Easing.inOut(Easing.sin);

// Hình "thở": lơ lửng nhẹ và vầng mặt trời mờ phía sau phát sáng chậm. Tắt hẳn khi bật "Giảm chuyển động".
export function AnimatedIllustration({ height, label, name }: AnimatedIllustrationProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const float = useSharedValue(0);
  const glow = useSharedValue(0);

  useEffect(() => {
    if (reduceMotion) {
      float.value = 0;
      glow.value = 0;
      return;
    }

    float.value = withRepeat(
      withSequence(withTiming(-FLOAT, { duration: HALF_CYCLE, easing: ease }), withTiming(0, { duration: HALF_CYCLE, easing: ease })),
      -1,
    );
    glow.value = withRepeat(
      withSequence(withTiming(1, { duration: HALF_CYCLE * 1.2, easing: ease }), withTiming(0, { duration: HALF_CYCLE * 1.2, easing: ease })),
      -1,
    );
  }, [float, glow, reduceMotion]);

  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: float.value }] }));
  const haloStyle = useAnimatedStyle(() => ({
    opacity: 0.14 + glow.value * 0.1,
    transform: [{ scale: 1 + glow.value * 0.07 }],
  }));

  const halo = height * 0.78;

  return (
    <View style={[styles.box, { height }]}>
      <Animated.View
        style={[
          styles.halo,
          { backgroundColor: colors.dawn, borderRadius: halo / 2, height: halo, width: halo },
          haloStyle,
        ]}
      />
      <Animated.View style={[StyleSheet.absoluteFill, floatStyle]}>
        <Illustration label={label} name={name} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', justifyContent: 'center', width: '100%' },
  halo: { position: 'absolute' },
});
