import { StyleSheet, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, Ellipse, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

import { useTheme } from '../styles/design_tokens';

// Nền ánh sáng mờ dùng cho các màn phụ (cùng ngôn ngữ với MoodSun nhưng không có mặt trời/mặt trăng): vầng sáng, sương, đáy tan vào nền.
export function AmbientGlow() {
  const { colors, isDark } = useTheme();
  const { width } = useWindowDimensions();
  const height = width * (260 / 360);
  const warm = isDark ? '#F1E9CF' : colors.dawn;

  return (
    <View pointerEvents="none" style={[styles.box, { height }]}>
      <Svg height="100%" preserveAspectRatio="xMidYMin slice" viewBox="0 0 360 260" width="100%">
        <Defs>
          <LinearGradient id="g_sky" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.brandSoft} stopOpacity="1" />
            <Stop offset="0.7" stopColor={colors.brandSoft} stopOpacity="0.15" />
            <Stop offset="1" stopColor={colors.brandSoft} stopOpacity="0" />
          </LinearGradient>
          <RadialGradient id="g_glow" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={warm} stopOpacity={isDark ? '0.28' : '0.5'} />
            <Stop offset="0.5" stopColor={warm} stopOpacity={isDark ? '0.1' : '0.18'} />
            <Stop offset="1" stopColor={warm} stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="g_haze" cx="0.5" cy="0.5" r="0.5">
            <Stop offset="0" stopColor={colors.brandMid} stopOpacity="0.62" />
            <Stop offset="1" stopColor={colors.brandMid} stopOpacity="0" />
          </RadialGradient>
          <LinearGradient id="g_fade" x1="0" x2="0" y1="0" y2="1">
            <Stop offset="0" stopColor={colors.canvas} stopOpacity="0" />
            <Stop offset="1" stopColor={colors.canvas} stopOpacity="1" />
          </LinearGradient>
        </Defs>
        <Rect fill="url(#g_sky)" height="260" width="360" />
        <Ellipse cx="290" cy="70" fill="url(#g_glow)" rx="170" ry="130" />
        <Ellipse cx="30" cy="150" fill="url(#g_haze)" rx="260" ry="44" />
        <Ellipse cx="340" cy="176" fill="url(#g_haze)" rx="250" ry="46" />
        <Ellipse cx="120" cy="206" fill="url(#g_haze)" rx="280" ry="50" />
        <Ellipse cx="300" cy="232" fill="url(#g_haze)" rx="260" ry="44" />
        <Rect fill="url(#g_fade)" height="90" width="360" y="170" />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { left: 0, position: 'absolute', right: 0, top: 0 },
});
