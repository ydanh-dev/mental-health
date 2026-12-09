import type { ReactNode } from 'react';
import { Platform, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { AppButton } from './app_button';
import { StepProgress } from './step_progress';
import { motion, space, type, useTheme } from '../styles/design_tokens';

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

// Khung một câu hỏi mỗi màn: tiêu đề, nội dung cuộn, nút chính dưới cùng, tiến độ ở giữa dưới cùng.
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
  const enter = FadeInDown.duration(motion.enter).reduceMotion(ReduceMotion.System);

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.topRow}>
        {onBack ? <AppButton label="Quay lại" onPress={onBack} variant="ghost" /> : <View />}
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter} style={styles.header}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {title}
          </Text>
          {description ? <Text style={[type.body, { color: colors.inkSoft }]}>{description}</Text> : null}
        </Animated.View>
        <Animated.View entering={enter.delay(motion.stagger * 2)} style={styles.body}>
          {children}
        </Animated.View>
      </ScrollView>

      <View style={styles.footer}>
        <AppButton disabled={isPrimaryDisabled} label={primaryLabel} onPress={onPrimary} />
        {onSecondary && secondaryLabel ? <AppButton label={secondaryLabel} onPress={onSecondary} variant="ghost" /> : null}
        {progress ? (
          <View style={styles.progress}>
            <StepProgress current={progress.current} total={progress.total} />
          </View>
        ) : null}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.sm },
  content: { gap: space.lg, paddingBottom: space.lg, paddingHorizontal: space.screen, paddingTop: space.xs },
  footer: { gap: space.xs, paddingBottom: space.lg, paddingHorizontal: space.screen, paddingTop: space.sm },
  header: { gap: space.xs },
  progress: { alignItems: 'center', paddingTop: space.xs },
  screen: { flex: 1 },
  topRow: {
    alignItems: 'flex-start',
    minHeight: 52,
    paddingHorizontal: space.sm,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) : 0,
  },
});
