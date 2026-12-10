import { useEffect } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { easeOut } from '../styles/motion_presets';
import Animated, { useAnimatedProps, useAnimatedStyle, useReducedMotion, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Defs, Ellipse, LinearGradient, Mask, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { Figure } from '../data/home_figures';
import { useTheme } from '../styles/design_tokens';

type MoodSunProps = {
  label: string;
  level: number;
  // Nhân vật thay cho quả cầu (xem home_figures.ts); null thì giữ quả cầu.
  figure?: Figure | null;
  poke?: number;
};

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const LOW = 250;
const HIGH = 150;
// Đường chân nhân vật (toạ độ viewBox 360x340): thấp hơn đỉnh đồi trước một chút để đồi trước che chân.
const GROUND = 296;
const STARS: Array<[number, number, number]> = [
  [48, 70, 1.6],
  [96, 36, 1.2],
  [300, 54, 1.8],
  [330, 118, 1.2],
  [262, 30, 1.4],
  [70, 140, 1.2],
];

// Giao diện sáng là mặt trời, giao diện tối là mặt trăng khuyết (cùng kiểu toả mềm).
// Nền ánh sáng mờ: mặt trời toả mềm (không viền cứng), vài lớp sương thay cho đồi, đáy tan vào nền.
// level 0 là sát đường chân trời, 1 là lên cao. Không có mức "xấu", chỉ là ánh sáng khác nhau.
export function MoodSun({ figure = null, label, level, poke = 0 }: MoodSunProps) {
  const { width } = useWindowDimensions();
  // Chiều cao theo tỉ lệ viewBox (360x340) để phần tan vào nền không bị cắt.
  const height = width * (340 / 360);
  const { colors, isDark } = useTheme();
  const isNight = isDark;
  const reduceMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(1, level));
  const progress = useSharedValue(reduceMotion ? clamped : 0);

  useEffect(() => {
    progress.value = reduceMotion ? clamped : withTiming(clamped, { duration: 900, easing: easeOut });
  }, [clamped, progress, reduceMotion]);

  // Chạm vào mặt trời: nó nhích lên một chút rồi hạ xuống.
  const bump = useSharedValue(0);

  useEffect(() => {
    if (poke > 0 && !reduceMotion) {
      bump.value = withSequence(withTiming(1, { duration: 260, easing: easeOut }), withTiming(0, { duration: 700, easing: easeOut }));
    }
  }, [bump, poke, reduceMotion]);

  const glowProps = useAnimatedProps(() => ({ cy: LOW + (HIGH - LOW) * progress.value - 16 * bump.value }));
  const coreProps = useAnimatedProps(() => ({ cy: LOW + (HIGH - LOW) * progress.value - 16 * bump.value }));
  const cutProps = useAnimatedProps(() => ({ cy: LOW + (HIGH - LOW) * progress.value - 14 - 16 * bump.value }));

  // Nhân vật bồng bềnh nhẹ quanh đúng chỗ quả cầu, và nhích lên khi chạm.
  const scale = width / 360;
  const figureSize = 150 * scale * (figure?.size ?? 1);
  const bob = useSharedValue(0);

  useEffect(() => {
    if (!reduceMotion) {
      bob.value = withRepeat(withSequence(withTiming(1, { duration: 2400 }), withTiming(0, { duration: 2400 })), -1);
    }
  }, [bob, reduceMotion]);

  // Nhân vật ngồi lọt giữa hai ngọn đồi, nên không được rời mặt đất: chỉ "thở" (co giãn quanh đáy) và nhích lên khi chạm.
  const bottom = figure?.bottom ?? 0.77;
  const figureTop = GROUND * scale - figureSize * bottom;
  const liftStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -16 * scale * bump.value }] }));
  const breathStyle = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 + 0.03 * bob.value }, { scaleX: 1 - 0.012 * bob.value }] }));

  const sky = isNight ? (isDark ? '#22394A' : '#CBD9EA') : colors.brandSoft;
  const light = isNight ? (isDark ? '#F1E9CF' : '#F6DC8E') : colors.dawn;
  const haze = isNight ? (isDark ? '#3A5A66' : '#9DB5CC') : colors.brandMid;

  return (
    <View accessibilityLabel={label} accessibilityRole="image" accessible pointerEvents="none" style={[styles.box, { height }]}>
      <Svg height="100%" preserveAspectRatio="xMidYMin slice" viewBox="0 0 360 340" width="100%">
        <Defs>
          <LinearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={sky} stopOpacity="1" />
            <Stop offset="0.75" stopColor={sky} stopOpacity="0.15" />
            <Stop offset="1" stopColor={sky} stopOpacity="0" />
          </LinearGradient>
          <RadialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={light} stopOpacity="0.6" />
            <Stop offset="0.45" stopColor={light} stopOpacity="0.22" />
            <Stop offset="1" stopColor={light} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="core" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={light} stopOpacity="1" />
            <Stop offset="0.6" stopColor={light} stopOpacity="0.95" />
            <Stop offset="1" stopColor={light} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="haze" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={haze} stopOpacity="0.55" />
            <Stop offset="1" stopColor={haze} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.canvas} stopOpacity="0" />
            <Stop offset="1" stopColor={colors.canvas} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#sky)" height="340" width="360" />
        <AnimatedCircle animatedProps={glowProps} cx="180" fill="url(#glow)" r="170" />
        {figure ? null : isNight ? (
          <>
            <Mask id="crescent">
              <Rect fill="#fff" height="340" width="360" />
              <AnimatedCircle animatedProps={cutProps} cx="198" fill="#000" r="40" />
            </Mask>
            <AnimatedCircle animatedProps={coreProps} cx="180" fill="url(#core)" mask="url(#crescent)" r="46" />
            {STARS.map(([x, y, r]) => (
              <Circle cx={x} cy={y} fill={light} key={`${x}-${y}`} opacity={0.75} r={r} />
            ))}
          </>
        ) : (
          <AnimatedCircle animatedProps={coreProps} cx="180" fill="url(#core)" r="46" />
        )}
        <Path d="M0 262C70 236 130 244 190 254S300 262 360 240V340H0Z" fill={isDark ? colors.brandSoft : colors.brandMid} opacity={0.75} />
      </Svg>
      {figure ? (
        <Animated.View style={[{ height: figureSize, left: (width - figureSize) / 2, position: 'absolute', top: figureTop, width: figureSize }, liftStyle]}>
          <Animated.Image source={figure.source} style={[{ height: figureSize, transformOrigin: `50% ${bottom * 100}%`, width: figureSize }, breathStyle]} />
        </Animated.View>
      ) : null}
      <Svg height="100%" pointerEvents="none" preserveAspectRatio="xMidYMin slice" style={StyleSheet.absoluteFill} viewBox="0 0 360 340" width="100%">
        <Defs>
          <RadialGradient id="haze2" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={haze} stopOpacity="0.55" />
            <Stop offset="1" stopColor={haze} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="fade2" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.canvas} stopOpacity="0" />
            <Stop offset="1" stopColor={colors.canvas} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Path d="M0 298C80 272 150 286 210 292S320 294 360 274V340H0Z" fill={isDark ? colors.brandMid : colors.brand} opacity={0.88} />
        <Ellipse cx="40" cy="285" fill="url(#haze2)" rx="230" ry="62" />
        <Ellipse cx="330" cy="300" fill="url(#haze2)" rx="210" ry="56" />
        <Rect fill="url(#fade2)" height="76" width="360" y="266" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { left: 0, position: 'absolute', right: 0, top: 0 },
});
