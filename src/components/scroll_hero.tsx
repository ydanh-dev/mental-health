import { useId } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  type AnimatedStyle,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '../styles/design_tokens';

// Điều khiển phần minh hoạ ở đầu màn hình khi cuộn: trôi lên nhẹ và mờ dần thay vì đứng yên để chữ đè lên.
export function useHeroScroll(fadeDistance: number) {
  const scrollY = useSharedValue(0);
  const reduceMotion = useReducedMotion();

  const onScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.value = event.contentOffset.y;
    },
  });

  const heroStyle = useAnimatedStyle(() => {
    const opacity = interpolate(scrollY.value, [0, fadeDistance], [1, 0], Extrapolation.CLAMP);

    if (reduceMotion) {
      return { opacity };
    }

    const translateY = scrollY.value > 0 ? -scrollY.value * 0.5 : 0;
    const pull = scrollY.value < 0 ? Math.min(-scrollY.value, 120) : 0;
    const scale = 1 + (pull / Math.max(fadeDistance, 160)) * 0.16;

    return {
      opacity,
      transform: [{ translateY }, { scale }],
    };
  });

  const scrimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(scrollY.value, [fadeDistance * 0.9, fadeDistance * 1.2], [0, 1], Extrapolation.CLAMP),
  }));

  return { heroStyle, onScroll, scrimStyle };
}

// Dải mờ chuyển tiếp ở mép trên khối nội dung, giúp nền canvas phủ lên hình minh hoạ êm hơn khi cuộn.
export function HeroEdgeFade({ height = 28 }: { height?: number }) {
  const { colors } = useTheme();
  const id = `edge_${useId().replace(/[^a-zA-Z0-9_]/g, '')}`;

  return (
    <View pointerEvents="none" style={[styles.edge, { height, top: -height }]}>
      <Svg height="100%" preserveAspectRatio="none" viewBox="0 0 10 100" width="100%">
        <Defs>
          <LinearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.canvas} stopOpacity="0" />
            <Stop offset="1" stopColor={colors.canvas} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${id})`} height="100" width="10" />
      </Svg>
    </View>
  );
}

// Lớp mờ nhẹ ở mép trên vùng cuộn để chữ không cắt gắt ngay dưới thanh trạng thái.
export function TopScrollFade({ height = 24, style }: { height?: number; style: AnimatedStyle<ViewStyle> }) {
  const { colors } = useTheme();
  const id = `top_${useId().replace(/[^a-zA-Z0-9_]/g, '')}`;

  return (
    <Animated.View pointerEvents="none" style={[styles.topFade, { height }, style]}>
      <Svg height="100%" preserveAspectRatio="none" viewBox="0 0 10 100" width="100%">
        <Defs>
          <LinearGradient id={id} x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.canvas} stopOpacity="1" />
            <Stop offset="1" stopColor={colors.canvas} stopOpacity="0" />
          </LinearGradient>
        </Defs>
        <Rect fill={`url(#${id})`} height="100" width="10" />
      </Svg>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  edge: { left: 0, position: 'absolute', right: 0 },
  topFade: { left: 0, position: 'absolute', right: 0, top: 0, zIndex: 2 },
});
