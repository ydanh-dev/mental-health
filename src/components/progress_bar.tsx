import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { motion, useTheme } from '../styles/design_tokens';

type ProgressBarProps = {
  label: string;
  value: number;
};

// Tiến độ mềm cho check-in dài: thanh mảnh, đổi mượt, không hiện số câu.
export function ProgressBar({ label, value }: ProgressBarProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, value));

  const progress = useSharedValue(clamped);

  useEffect(() => {
    progress.value = reduceMotion ? clamped : withTiming(clamped, { duration: motion.enter });
  }, [clamped, progress, reduceMotion]);

  const fill = useAnimatedStyle(() => ({ width: `${progress.value * 100}%` }));

  return (
    <View
      accessibilityLabel={label}
      accessibilityRole="progressbar"
      accessibilityValue={{ max: 100, min: 0, now: Math.round(clamped * 100) }}
      accessible
      style={[styles.track, { backgroundColor: colors.brandSoft }]}
    >
      <Animated.View style={[styles.fill, { backgroundColor: colors.brand }, fill]} />
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { borderRadius: 3, height: 6 },
  track: { borderRadius: 3, height: 6, overflow: 'hidden', width: '100%' },
});
