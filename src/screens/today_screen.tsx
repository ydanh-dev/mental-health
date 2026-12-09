import { Platform, Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

import { AppButton } from '../components/app_button';
import { CrisisCard } from '../components/crisis_card';
import { MoodSun } from '../components/mood_sun';
import { buildMoodInsight } from '../data/mood_history_content';
import { todayContent as content } from '../data/today_content';
import { fonts, motion, radii, space, type, useTheme } from '../styles/design_tokens';
import type { MoodEntry } from '../types/mood_history';

type TodayScreenProps = {
  displayName?: string;
  entries: MoodEntry[];
  onBreathe: () => void;
  onCheckIn: () => void;
  onOpenSettings: () => void;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function TodayScreen({ displayName, entries, onBreathe, onCheckIn, onOpenSettings }: TodayScreenProps) {
  const { colors } = useTheme();
  const latest = entries[0];
  const enter = (delay: number) => FadeInDown.delay(delay).duration(motion.enter).reduceMotion(ReduceMotion.System);
  const isToday = latest ? Date.now() - new Date(latest.timestamp).getTime() < DAY_MS : false;
  const showCrisis = Boolean(latest?.isCrisis && isToday);
  const initial = (displayName?.trim().charAt(0) || 'S').toUpperCase();

  return (
    <View style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <MoodSun label={latest ? content.sun(latest.who5_pct) : content.empty} level={latest ? latest.who5_pct / 100 : 0.5} />
      <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <Animated.View entering={enter(0)} style={styles.header}>
          <Text accessibilityRole="header" style={[type.title, styles.greeting, { color: colors.ink }]}>
            {content.greeting(new Date().getHours(), displayName)}
          </Text>
          <Pressable
            accessibilityLabel={content.settings}
            accessibilityRole="button"
            onPress={onOpenSettings}
            style={[styles.avatar, { backgroundColor: colors.brandSoft }]}
          >
            <Text style={[type.headline, { color: colors.brand, fontFamily: fonts.semibold }]}>{initial}</Text>
          </Pressable>
        </Animated.View>

        <View style={styles.sunSpace} />

        <Animated.View entering={enter(180)} style={styles.copy}>
          <Text style={[type.headline, { color: colors.ink }]}>{latest ? content.sun(latest.who5_pct) : content.empty}</Text>
          {entries.length > 0 ? (
            <Text style={[type.body, { color: colors.inkSoft }]}>{buildMoodInsight(entries)}</Text>
          ) : null}
        </Animated.View>

        {showCrisis ? <CrisisCard /> : null}

        <Animated.View entering={enter(260)} style={styles.actions}>
          <AppButton label={latest && isToday ? content.checkinAgain : content.checkin} onPress={onCheckIn} />
          <AppButton label={content.breathe} onPress={onBreathe} variant="secondary" />
        </Animated.View>
      </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.sm },
  avatar: { alignItems: 'center', borderRadius: radii.pill, height: 48, justifyContent: 'center', width: 48 },
  content: {
    gap: space.lg,
    paddingBottom: space.lg,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  copy: { gap: space.xs },
  greeting: { flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', gap: space.sm, justifyContent: 'space-between' },
  screen: { flex: 1 },
  sunSpace: { height: 180 },
});
