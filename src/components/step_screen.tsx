import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { AppButton } from './app_button';
import { StepProgress } from './step_progress';
import { fonts, space, type, useTheme } from '../styles/design_tokens';
import { zoomIn } from '../styles/motion_presets';

type StepScreenProps = {
  children: ReactNode;
  description?: string;
  isPrimaryDisabled?: boolean;
  onBack?: () => void;
  onPrimary: () => void;
  onSecondary?: () => void;
  primaryLabel: string;
  progress?: { current: number; total: number };
  secondaryLabel?: string;
  title: string;
};

// Khung một câu hỏi mỗi màn: thanh trên giữ Quay lại + tiến độ gọn, vùng giữa cuộn thoáng, nút chính ở tầm ngón cái.
export function StepScreen({
  children,
  description,
  isPrimaryDisabled,
  onBack,
  onPrimary,
  onSecondary,
  primaryLabel,
  progress,
  secondaryLabel,
  title,
}: StepScreenProps) {
  const { colors } = useTheme();

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.topRow}>
        {onBack ? (
          <Pressable
            accessibilityLabel="Quay lại"
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onBack();
            }}
            style={({ pressed }) => [styles.backButton, pressed && styles.dimmed]}
          >
            <Svg fill="none" height={18} viewBox="0 0 24 24" width={18}>
              <Path d="M15 5l-7 7 7 7" stroke={colors.brand} strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} />
            </Svg>
            <Text style={[type.callout, { color: colors.brand, fontFamily: fonts.semibold }]}>Quay lại</Text>
          </Pressable>
        ) : (
          <View />
        )}
        {progress ? <StepProgress current={progress.current} total={progress.total} /> : null}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={zoomIn(0)} key={title} style={styles.header}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {title}
          </Text>
          {description ? <Text style={[type.callout, { color: colors.inkSoft }]}>{description}</Text> : null}
        </Animated.View>
        <Animated.View entering={zoomIn(60)} key={`${title}-body`} style={styles.body}>
          {children}
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton disabled={isPrimaryDisabled} label={primaryLabel} onPress={onPrimary} />
        {onSecondary && secondaryLabel ? (
          <Pressable
            accessibilityLabel={secondaryLabel}
            accessibilityRole="button"
            hitSlop={8}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onSecondary();
            }}
            style={({ pressed }) => [styles.skipButton, pressed && styles.dimmed]}
          >
            <Text style={[type.callout, { color: colors.inkSoft, fontFamily: fonts.medium }]}>{secondaryLabel}</Text>
          </Pressable>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  backButton: { alignItems: 'center', flexDirection: 'row', gap: space.xs / 2, minHeight: 44, paddingRight: space.xs },
  body: { gap: space.sm },
  content: { gap: space.lg, paddingBottom: space.lg, paddingHorizontal: space.screen, paddingTop: space.xs },
  dimmed: { opacity: 0.55 },
  footer: { gap: space.xs, paddingBottom: space.md, paddingHorizontal: space.screen, paddingTop: space.xs },
  header: { gap: space.xs },
  screen: { flex: 1 },
  skipButton: { alignItems: 'center', justifyContent: 'center', minHeight: 44 },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    minHeight: 48,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.xs : space.xs,
  },
});
