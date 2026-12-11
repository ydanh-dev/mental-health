import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

import { TypingDots } from './typing_dots';
import { fonts, motion, radii, space, type, useTheme } from '../styles/design_tokens';
import { zoomIn, zoomOut } from '../styles/motion_presets';

type AppButtonProps = {
  disabled?: boolean;
  icon?: ReactNode;
  label: string;
  labelFontScale?: number;
  loading?: boolean;
  onPress: () => void;
  size?: 'regular' | 'small';
  variant?: 'ghost' | 'primary' | 'secondary';
};

export function AppButton({ disabled = false, icon, label, labelFontScale, loading = false, onPress, size = 'regular', variant = 'primary' }: AppButtonProps) {
  const { colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const isPrimary = variant === 'primary';
  const isInactive = disabled || loading;
  const scaledLabel = labelFontScale === undefined
    ? undefined
    : {
        flexShrink: 1,
        fontSize: type.body.fontSize * labelFontScale,
        lineHeight: type.body.lineHeight * labelFontScale,
        textAlign: 'center' as const,
      };

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const labelStyle = useAnimatedStyle(() => ({ opacity: withTiming(loading ? 0 : 1, { duration: 160 }), transform: [{ scale: withTiming(loading ? 0.9 : 1, { duration: 160 }) }] }));

  const handlePressIn = () => {
    if (!reduceMotion) {
      scale.value = withTiming(0.97, { duration: motion.press });
    }
  };

  const handlePressOut = () => {
    scale.value = withTiming(1, { duration: motion.press });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);
    onPress();
  };

  return (
    <Animated.View style={[animatedStyle, isInactive && styles.inactive]}>
      <Pressable
        accessibilityLabel={label}
        accessibilityRole="button"
        accessibilityState={{ busy: loading, disabled: isInactive }}
        disabled={isInactive}
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.base,
          size === 'small' && styles.small,
          isPrimary && { backgroundColor: colors.brand },
          variant === 'secondary' && { backgroundColor: colors.surface, borderColor: colors.line, borderWidth: 1 },
        ]}
      >
        <Animated.View style={[styles.row, labelStyle]}>
          {icon}
          <Text allowFontScaling={labelFontScale === undefined} style={[type.body, styles.label, scaledLabel, { color: isPrimary ? colors.onBrand : variant === 'ghost' ? colors.brand : colors.ink }]}>
            {label}
          </Text>
        </Animated.View>
        {loading ? (
          <Animated.View entering={zoomIn()} exiting={zoomOut} style={styles.dots}>
            <TypingDots color={isPrimary ? colors.onBrand : colors.brand} />
          </Animated.View>
        ) : null}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    borderRadius: radii.pill,
    justifyContent: 'center',
    minHeight: 52,
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  dots: { alignItems: 'center', bottom: 0, justifyContent: 'center', left: 0, position: 'absolute', right: 0, top: 0 },
  inactive: { opacity: 0.55 },
  small: { minHeight: 44, paddingVertical: 6 },
  label: { fontFamily: fonts.semibold },
  row: { alignItems: 'center', flexDirection: 'row', gap: space.sm },
});
