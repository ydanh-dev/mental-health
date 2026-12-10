import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { useTheme } from '../styles/design_tokens';

// Ba chấm "đang nghĩ" nhịp chậm. Khi bật "Giảm chuyển động" thì đứng yên.
export function TypingDots({ color }: { color?: string }) {
  return (
    <View accessibilityLabel="Đang soạn" accessible style={styles.row}>
      {[0, 1, 2].map((index) => (
        <Dot color={color} delay={index * 180} key={index} />
      ))}
    </View>
  );
}

function Dot({ color, delay }: { color?: string; delay: number }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const level = useSharedValue(0.3);

  useEffect(() => {
    if (reduceMotion) {
      level.value = 0.6;
      return;
    }

    level.value = withDelay(
      delay,
      withRepeat(withSequence(withTiming(1, { duration: 450 }), withTiming(0.3, { duration: 450 })), -1),
    );
  }, [delay, level, reduceMotion]);

  const style = useAnimatedStyle(() => ({ opacity: level.value }));

  return <Animated.View style={[styles.dot, { backgroundColor: color ?? colors.brand }, style]} />;
}

const styles = StyleSheet.create({
  dot: { borderRadius: 4, height: 8, width: 8 },
  row: { alignItems: 'center', flexDirection: 'row', gap: 6, minHeight: 24 },
});
