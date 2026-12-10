import { Pressable, StyleSheet, View, useWindowDimensions } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Defs, Ellipse, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';

import type { Figure } from '../data/home_figures';
import { useTheme } from '../styles/design_tokens';

type LandscapeProps = {
  // Nhân vật ngồi lọt giữa hai ngọn đồi: đồi sau ở sau nhân vật, đồi trước và sương che chân.
  figure?: Figure | null;
  // Kiểu animated áp lên ảnh nhân vật (ví dụ nảy lên khi chạm).
  figureStyle?: object;
  onFigurePress?: () => void;
  // Tỉ lệ cao/rộng của khung (mặc định 0.62: khoảng 240pt trên máy 390pt).
  ratio?: number;
};

const GROUND = 198;

// Phong cảnh dùng chung cho các màn phụ: trời mờ, hai ngọn đồi sage, sương trên đồi, chân tan vào nền. Không thẻ viền.
export function Landscape({ figure, figureStyle, onFigurePress, ratio = 0.62 }: LandscapeProps) {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const height = width * ratio;
  const scale = width / 360;
  const warm = isDark ? '#F1E9CF' : colors.dawn;
  const size = 150 * scale * (figure?.size ?? 1) * 0.8;
  const common = { height: '100%', preserveAspectRatio: 'xMidYMax slice', viewBox: '0 0 360 223', width: '100%' } as const;

  return (
    <View pointerEvents="box-none" style={[styles.box, { height }]}>
      <Svg {...common} style={StyleSheet.absoluteFill}>
        <Defs>
          <LinearGradient id="l_sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.brandSoft} stopOpacity="1" />
            <Stop offset="0.8" stopColor={colors.brandSoft} stopOpacity="0.15" />
            <Stop offset="1" stopColor={colors.brandSoft} stopOpacity="0" />
          </LinearGradient>
          <RadialGradient id="l_glow" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={warm} stopOpacity={isDark ? '0.3' : '0.55'} />
            <Stop offset="1" stopColor={warm} stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect fill="url(#l_sky)" height="223" width="360" />
        <Ellipse cx="180" cy="120" fill="url(#l_glow)" rx="190" ry="120" />
        <Path d="M0 170C70 146 130 154 190 164S300 170 360 148V223H0Z" fill={isDark ? colors.brandSoft : colors.brandMid} opacity={0.75} />
      </Svg>
      {figure ? (
        <Pressable
          accessibilityRole="button"
          disabled={!onFigurePress}
          onPress={onFigurePress}
          style={{ height: size, left: (width - size) / 2, position: 'absolute', top: GROUND * scale - size * figure.bottom + 4 * scale, width: size }}
        >
          <Animated.Image source={figure.source} style={[{ height: size, transformOrigin: `50% ${figure.bottom * 100}%`, width: size }, figureStyle]} />
        </Pressable>
      ) : null}
      <Svg {...common} pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Defs>
          <RadialGradient id="l_haze" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={colors.brandMid} stopOpacity="0.55" />
            <Stop offset="1" stopColor={colors.brandMid} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="l_fade" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.canvas} stopOpacity="0" />
            <Stop offset="1" stopColor={colors.canvas} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Path d="M0 196C80 172 150 186 210 192S320 194 360 174V223H0Z" fill={isDark ? colors.brandMid : colors.brand} opacity={0.88} />
        <Ellipse cx="60" cy="190" fill="url(#l_haze)" rx="230" ry="46" />
        <Ellipse cx="320" cy="200" fill="url(#l_haze)" rx="210" ry="42" />
        <Rect fill="url(#l_fade)" height="52" width="360" y="171" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { left: 0, position: 'absolute', right: 0, top: 0 },
});
