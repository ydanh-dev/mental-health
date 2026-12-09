import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated';

import { motion, space, useTheme } from '../styles/design_tokens';

type StepProgressProps = {
  current: number;
  total: number;
};

// Tiến độ mềm: chấm hiện tại giãn thành viên thuốc, không dùng số "1 / 2" như tài liệu.
export function StepProgress({ current, total }: StepProgressProps) {
  return (
    <View
      accessibilityLabel={`Bước ${current} trên ${total}`}
      accessibilityRole="progressbar"
      accessibilityValue={{ max: total, min: 1, now: current }}
      accessible
      style={styles.row}
    >
      {Array.from({ length: total }, (_, index) => (
        <Dot isActive={index + 1 === current} isDone={index + 1 < current} key={index} />
      ))}
    </View>
  );
}

function Dot({ isActive, isDone }: { isActive: boolean; isDone: boolean }) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();

  const style = useAnimatedStyle(() => ({
    backgroundColor: isActive || isDone ? colors.brand : colors.line,
    opacity: isDone ? 0.55 : 1,
    width: reduceMotion ? (isActive ? 28 : 8) : withTiming(isActive ? 28 : 8, { duration: motion.enter / 2 }),
  }));

  return <Animated.View style={[styles.dot, style]} />;
}

const styles = StyleSheet.create({
  dot: { borderRadius: 4, height: 8 },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.xs / 2 + 2 },
});
