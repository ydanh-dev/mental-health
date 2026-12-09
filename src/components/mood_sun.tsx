import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedProps, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

import { useTheme } from '../styles/design_tokens';

type MoodSunProps = {
  label: string;
  level: number;
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const LOW = 168;
const HIGH = 92;

// Mặt trời trên đường chân trời: level 0 là sát đường chân trời, 1 là lên cao. Không có mức "xấu", chỉ là ánh sáng khác nhau.
export function MoodSun({ label, level }: MoodSunProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, level));
  const progress = useSharedValue(reduceMotion ? clamped : 0);

  useEffect(() => {
    progress.value = reduceMotion ? clamped : withSpring(clamped, { damping: 18, stiffness: 60 });
  }, [clamped, progress, reduceMotion]);

  const sunProps = useAnimatedProps(() => ({ cy: LOW + (HIGH - LOW) * progress.value }));
  const haloProps = useAnimatedProps(() => ({ cy: LOW + (HIGH - LOW) * progress.value, opacity: 0.18 + 0.12 * progress.value }));

  return (
    <View accessibilityLabel={label} accessibilityRole="image" accessible style={styles.box}>
      <Svg height="100%" preserveAspectRatio="xMidYMid slice" viewBox="0 0 320 200" width="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.brandSoft} />
            <Stop offset="1" stopColor={colors.canvas} />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#sky)" height="200" width="320" />
        <AnimatedCircle animatedProps={haloProps} cx="160" fill={colors.dawn} r="62" />
        <AnimatedCircle animatedProps={sunProps} cx="160" fill={colors.dawn} r="30" />
        <Path d="M0 160c70-34 130-20 180-8s100 8 140-16v64H0z" fill={colors.brandMid} />
        <Path d="M0 182c80-26 140-12 200-4s90 0 120-12v34H0z" fill={colors.brand} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { aspectRatio: 1.6, borderRadius: 24, overflow: 'hidden', width: '100%' },
});
