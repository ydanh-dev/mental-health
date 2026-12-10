import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { sunLoaderSource } from '../data/home_figures';
import { useTheme } from '../styles/design_tokens';

// Màn chờ ngắn khi app đang nạp hồ sơ: bé mặt trời thở chậm (to ra nhỏ lại) thay cho màn trống. Giảm chuyển động thì đứng yên.
export function ScreenLoader() {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const breath = useSharedValue(0);

  useEffect(() => {
    if (!reduceMotion) {
      const ease = Easing.inOut(Easing.sin);

      breath.value = withRepeat(withSequence(withTiming(1, { duration: 1600, easing: ease }), withTiming(0, { duration: 1600, easing: ease })), -1);
    }
  }, [breath, reduceMotion]);

  const style = useAnimatedStyle(() => ({ opacity: 0.8 + breath.value * 0.2, transform: [{ scale: 0.92 + breath.value * 0.12 }] }));

  return (
    <View accessibilityLabel="Đang tải" accessible style={[styles.box, { backgroundColor: colors.canvas }]}>
      <Animated.Image source={sunLoaderSource} style={[styles.sun, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  sun: { height: 120, width: 120 },
});
