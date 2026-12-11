import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { fonts, motion, radii, space, type, useTheme } from '../styles/design_tokens';

type OptionTileProps = {
  body?: string;
  isSelected: boolean;
  mode?: 'multi' | 'single';
  onPress: () => void;
  title: string;
};

// Ô lựa chọn: nền surface thoáng (không đóng khung viền đậm), khi chọn chuyển pastel brandSoft + dấu tích SVG mảnh.
export function OptionTile({ body, isSelected, mode = 'single', onPress, title }: OptionTileProps) {
  const { colors, isDark } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        accessibilityLabel={body ? `${title}. ${body}` : title}
        accessibilityRole={mode === 'multi' ? 'checkbox' : 'radio'}
        accessibilityState={{ checked: isSelected }}
        onPress={() => {
          Haptics.selectionAsync().catch(() => undefined);
          onPress();
        }}
        onPressIn={() => {
          if (!reduceMotion) {
            scale.value = withTiming(0.985, { duration: motion.press });
          }
        }}
        onPressOut={() => {
          scale.value = withTiming(1, { duration: motion.press });
        }}
        style={[
          styles.tile,
          {
            backgroundColor: isSelected ? colors.brandSoft : colors.surface,
            borderColor: isSelected ? colors.brandMid : isDark ? colors.line : 'transparent',
            borderWidth: isSelected ? 1.5 : isDark ? StyleSheet.hairlineWidth : 0,
            shadowColor: colors.ink,
            shadowOpacity: isSelected || isDark ? 0 : 0.04,
          },
        ]}
      >
        <View style={styles.copy}>
          <Text style={[type.body, { color: colors.ink, fontFamily: fonts.semibold }]}>{title}</Text>
          {body ? <Text style={[type.callout, { color: colors.inkSoft }]}>{body}</Text> : null}
        </View>
        <View
          style={[
            styles.mark,
            mode === 'multi' ? styles.markSquare : styles.markRound,
            {
              backgroundColor: isSelected ? colors.brand : 'transparent',
              borderColor: isSelected ? colors.brand : colors.line,
            },
          ]}
        >
          {isSelected ? (
            <Svg fill="none" height={14} viewBox="0 0 24 24" width={14}>
              <Path d="M5 12.5l4.5 4.5 9.5-9.5" stroke={colors.onBrand} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.4} />
            </Svg>
          ) : null}
        </View>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  copy: { flex: 1, gap: 2 },
  mark: { alignItems: 'center', borderWidth: 1.5, height: 24, justifyContent: 'center', width: 24 },
  markRound: { borderRadius: 12 },
  markSquare: { borderRadius: 8 },
  tile: {
    alignItems: 'center',
    borderRadius: radii.card,
    elevation: 1,
    flexDirection: 'row',
    gap: space.sm,
    minHeight: 60,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    shadowOffset: { height: 2, width: 0 },
    shadowRadius: 8,
  },
});
