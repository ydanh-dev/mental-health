import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  clamp,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from 'react-native-reanimated';

import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
import { easeOut } from '../styles/motion_presets';

type DialOption = { label: string; value: string };

type ScaleDialProps = {
  // Thứ tự từ nhiều nhất (trên) đến ít nhất (dưới).
  options: DialOption[];
  onChange: (value: string | null) => void;
};

const BASE_STEP = 56;
const ROW_HEIGHT = 48;
const TRACK_WIDTH = 44;
const TRACK_X = TRACK_WIDTH / 2;
const ORB = 26;
const GLOW = 48;
const STOP = 10;

// Thang dọc: kéo trên thanh (hoặc chạm vào từng mức) để đặt điểm tròn ngay trên đường dẫn.
export function ScaleDial({ onChange, options }: ScaleDialProps) {
  const { colors, isDark } = useTheme();
  const { fontScale } = useWindowDimensions();
  const reduceMotion = useReducedMotion();
  const scaleFactor = Math.min(fontScale, 2);
  const step = fontScale > 1.25 ? Math.round(BASE_STEP * Math.min(fontScale, 1.65)) : BASE_STEP;
  const max = (options.length - 1) * step;

  const [index, setIndex] = useState<number | null>(null);
  const initialY = Math.floor((options.length - 1) / 2) * step;
  const y = useSharedValue(initialY);
  const start = useSharedValue(initialY);
  const touched = useSharedValue(0);
  const pulse = useSharedValue(0);
  const lastIndex = useRef<number | null>(null);

  const select = (next: number, fromGesture = false) => {
    const clampedIndex = Math.max(0, Math.min(options.length - 1, next));

    if (lastIndex.current !== clampedIndex) {
      lastIndex.current = clampedIndex;
      setIndex(clampedIndex);
      onChange(options[clampedIndex].value);
      Haptics.selectionAsync().catch(() => undefined);
      touched.value = withTiming(1, { duration: 180 });
      if (!reduceMotion) {
        pulse.value = withSequence(
          withTiming(1, { duration: 110, easing: easeOut }),
          withTiming(0, { duration: 220, easing: easeOut }),
        );
      }
    } else if (touched.value === 0) {
      touched.value = withTiming(1, { duration: 180 });
    }

    if (!fromGesture) {
      const targetY = clampedIndex * step;

      y.value = reduceMotion ? targetY : withTiming(targetY, { duration: 240, easing: easeOut });
    }
  };

  const pan = Gesture.Pan()
    .onBegin((event) => {
      const target = clamp(event.y - ROW_HEIGHT / 2, 0, max);

      start.value = target;
      y.value = target;
      runOnJS(select)(Math.round(target / step), true);
    })
    .onUpdate((event) => {
      const nextY = clamp(start.value + event.translationY, 0, max);

      y.value = nextY;
      runOnJS(select)(Math.round(nextY / step), true);
    })
    .onEnd(() => {
      const snapped = Math.round(y.value / step) * step;

      y.value = reduceMotion ? snapped : withTiming(snapped, { duration: 220, easing: easeOut });
    });

  const orbStyle = useAnimatedStyle(() => {
    const activeColor = interpolateColor(y.value, [0, max], [colors.dawn, colors.brandMid]);

    return {
      backgroundColor: interpolateColor(touched.value, [0, 1], [colors.canvas, activeColor]),
      borderColor: interpolateColor(touched.value, [0, 1], [colors.brandMid, colors.canvas]),
      transform: [{ translateY: y.value }, { scale: reduceMotion ? 1 : 1 + pulse.value * 0.16 }],
    };
  });

  const glowStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(y.value, [0, max], [colors.dawn, colors.brandMid]),
    opacity: touched.value * (0.28 + pulse.value * 0.16),
    transform: [{ translateY: y.value }, { scale: reduceMotion ? 1 : 1 + pulse.value * 0.2 }],
  }));

  const fillStyle = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(y.value, [0, max], [colors.dawn, colors.brandMid]),
    height: Math.max(0, max - y.value),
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
        accessibilityHint="Chạm hoặc vuốt lên xuống trên thanh dọc để chọn mức"
        accessibilityRole="adjustable"
        accessibilityValue={{ text: index === null ? 'Chưa chọn' : options[index].label }}
        accessible
        onAccessibilityAction={(event) => nudge(event.nativeEvent.actionName === 'decrement' ? -1 : 1)}
        style={[styles.root, { height: max + ROW_HEIGHT }]}
      >
        <View style={[styles.rail, { backgroundColor: colors.line, height: max, top: ROW_HEIGHT / 2 }]} />
        <Animated.View style={[styles.rail, styles.fill, { bottom: ROW_HEIGHT / 2 }, fillStyle]} />

        {options.map((option, position) => {
          const isSelected = index === position;
          const isFilled = index !== null && position >= index;

          return (
            <View key={option.value} style={[styles.row, { top: position * step }]}>
              <View
                style={[
                  styles.stop,
                  {
                    backgroundColor: isFilled ? colors.brandMid : colors.canvas,
                    borderColor: isFilled ? colors.brandMid : colors.line,
                  },
                ]}
              />
              <Pressable
                accessibilityElementsHidden
                importantForAccessibility="no-hide-descendants"
                onPress={() => select(position)}
                style={[styles.labelHit, isSelected && { backgroundColor: colors.brandSoft }]}
              >
                <Text
                  allowFontScaling={false}
                  style={[
                    type.body,
                    {
                      color: isSelected ? colors.ink : index === null ? colors.ink : colors.inkSoft,
                      fontFamily: isSelected ? fonts.semibold : fonts.regular,
                      fontSize: (isSelected ? 17 : 16) * scaleFactor,
                      lineHeight: (isSelected ? 24 : 23) * scaleFactor,
                    },
                  ]}
                >
                  {option.label}
                </Text>
              </Pressable>
            </View>
          );
        })}

        <Animated.View pointerEvents="none" style={[styles.glow, glowStyle]} />
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orb,
            {
              shadowColor: colors.ink,
              shadowOpacity: isDark ? 0.3 : 0.14,
            },
            orbStyle,
          ]}
        />
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fill: { left: TRACK_X - 1.5, position: 'absolute', width: 3 },
  glow: {
    borderRadius: GLOW / 2,
    height: GLOW,
    left: TRACK_X - GLOW / 2,
    position: 'absolute',
    top: ROW_HEIGHT / 2 - GLOW / 2,
    width: GLOW,
  },
  labelHit: {
    borderRadius: radii.field,
    flex: 1,
    justifyContent: 'center',
    marginLeft: TRACK_WIDTH + space.xs,
    minHeight: ROW_HEIGHT,
    paddingHorizontal: space.md,
    paddingVertical: space.xs,
  },
  orb: {
    borderRadius: ORB / 2,
    borderWidth: 3,
    elevation: 3,
    height: ORB,
    left: TRACK_X - ORB / 2,
    position: 'absolute',
    shadowOffset: { height: 2, width: 0 },
    shadowRadius: 6,
    top: ROW_HEIGHT / 2 - ORB / 2,
    width: ORB,
  },
  rail: { borderRadius: 2, left: TRACK_X - 1.5, position: 'absolute', width: 3 },
  root: { width: '100%' },
  row: { alignItems: 'center', flexDirection: 'row', left: 0, minHeight: ROW_HEIGHT, position: 'absolute', right: 0 },
  stop: { borderRadius: STOP / 2, borderWidth: 1.5, height: STOP, left: TRACK_X - STOP / 2, position: 'absolute', width: STOP },
});
