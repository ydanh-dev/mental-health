import * as Haptics from 'expo-haptics';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  clamp,
  Easing,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

import { fonts, space, type, useTheme } from '../styles/design_tokens';

type DialOption = { label: string; value: string };

type ScaleDialProps = {
  // Thứ tự từ nhiều nhất (trên) đến ít nhất (dưới).
  options: DialOption[];
  onChange: (value: string | null) => void;
};

const STEP = 56;
const ORB = 46;

// Thang dọc: kéo (hoặc chạm vào chữ) để đặt mặt trời ở mức gần nhất với bạn. Trên là nhiều, dưới là ít.
export function ScaleDial({ onChange, options }: ScaleDialProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const max = (options.length - 1) * STEP;
  const [index, setIndex] = useState<number | null>(null);
  const y = useSharedValue(max / 2);
  const start = useSharedValue(max / 2);
  const touched = useSharedValue(0);
  const pulse = useSharedValue(0);
  const breathe = useSharedValue(0);
  const lastIndex = useRef<number | null>(null);

  useEffect(() => {
    if (reduceMotion) {
      return;
    }

    breathe.value = withRepeat(withTiming(1, { duration: 1400, easing: Easing.inOut(Easing.sin) }), -1, true);
  }, [breathe, reduceMotion]);

  const select = (next: number, fromGesture = false) => {
    if (lastIndex.current === next) {
      return;
    }

    lastIndex.current = next;
    setIndex(next);
    onChange(options[next].value);
    Haptics.selectionAsync().catch(() => undefined);
    touched.value = withTiming(1, { duration: 200 });
    pulse.value = withSequence(withTiming(1, { duration: 120 }), withSpring(0, { damping: 9, stiffness: 160 }));

    if (!fromGesture) {
      y.value = withSpring(next * STEP, { damping: 14, stiffness: 150 });
    }
  };

  const pan = Gesture.Pan()
    .onBegin(() => {
      start.value = y.value;
    })
    .onUpdate((event) => {
      y.value = clamp(start.value + event.translationY, 0, max);
      runOnJS(select)(Math.round(y.value / STEP), true);
    })
    .onEnd(() => {
      y.value = withSpring(Math.round(y.value / STEP) * STEP, { damping: 14, stiffness: 160 });
    });

  const orbStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(y.value, [0, max], [colors.dawn, colors.brandMid]),
    opacity: interpolate(touched.value, [0, 1], [0.7, 1]),
    transform: [{ translateY: y.value }, { scale: 1 + pulse.value * 0.22 + (1 - touched.value) * breathe.value * 0.08 }],
  }));

  const glowStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(y.value, [0, max], [colors.dawn, colors.brandMid]),
    opacity: interpolate(touched.value, [0, 1], [0.18 + breathe.value * 0.14, 0.32]) + pulse.value * 0.2,
    transform: [{ translateY: y.value }, { scale: 1 + (1 - touched.value) * breathe.value * 0.25 + pulse.value * 0.3 }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(y.value, [0, max], [colors.dawn, colors.brandMid]),
    height: max - y.value,
    opacity: touched.value,
  }));

  const nudge = (delta: number) => {
    select(Math.max(0, Math.min(options.length - 1, (index ?? Math.floor(options.length / 2)) + delta)));
  };

  return (
    <GestureDetector gesture={pan}>
      <View
        accessibilityActions={[
          { label: 'Nhiều hơn', name: 'decrement' },
          { label: 'Ít hơn', name: 'increment' },
        ]}
        accessibilityHint="Vuốt lên hoặc xuống để chọn mức"
        accessibilityRole="adjustable"
        accessibilityValue={{ text: index === null ? 'Chưa chọn' : options[index].label }}
        accessible
        onAccessibilityAction={(event) => nudge(event.nativeEvent.actionName === 'decrement' ? -1 : 1)}
        style={[styles.root, { height: max + ORB }]}
      >
        <View style={[styles.rail, { backgroundColor: colors.line, height: max, top: ORB / 2 }]} />
        <Animated.View style={[styles.rail, styles.fill, { bottom: ORB / 2 }, fillStyle]} />

        {options.map((option, position) => {
          const isSelected = index === position;

          return (
            <View key={option.value} style={[styles.row, { top: position * STEP }]}>
              <View style={[styles.stop, { backgroundColor: index !== null && position >= index ? colors.brand : colors.line }]} />
              <Pressable
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                onPress={() => select(position)}
                style={styles.labelHit}
              >
                <Text
                  style={[
                    type.body,
                    {
                      color: isSelected ? colors.ink : index === null ? colors.ink : colors.inkSoft,
                      fontFamily: isSelected ? fonts.semibold : fonts.regular,
                      fontSize: isSelected ? 18 : 16,
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            </View>
          );
        })}

        <Animated.View style={[styles.orb, styles.glow, glowStyle]} />
        <Animated.View style={[styles.orb, orbStyle]} />
      </View>
    </GestureDetector>
  );
}

const CENTER = ORB / 2;

const styles = StyleSheet.create({
  fill: { left: CENTER - 2, position: 'absolute', width: 4 },
  glow: { height: ORB * 1.9, left: CENTER - ORB * 0.95, top: CENTER - ORB * 0.95, width: ORB * 1.9 },
  labelHit: { flex: 1, height: ORB, justifyContent: 'center', paddingLeft: ORB + space.sm },
  orb: { borderRadius: ORB, height: ORB, left: 0, position: 'absolute', top: 0, width: ORB },
  rail: { borderRadius: 2, left: CENTER - 2, position: 'absolute', width: 4 },
  root: { width: '100%' },
  row: { alignItems: 'center', flexDirection: 'row', height: ORB, left: 0, position: 'absolute', right: 0 },
  stop: { borderRadius: 4, height: 8, left: CENTER - 4, position: 'absolute', width: 8 },
});
