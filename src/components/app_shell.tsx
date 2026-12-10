import { useCallback, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, runOnJS, useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';

import { TabBar, type TabKey } from './tab_bar';
import { useAuth } from '../hooks/use_auth';
import { useMoodHistory } from '../hooks/use_mood_history';
import type { ScoreResult } from '../hooks/use_scoring';
import type { UserProfile } from '../hooks/use_user_profile';
import { BreathingScreen } from '../screens/breathing_screen';
import { ChatScreen } from '../screens/chat_screen';
import { CheckInScreen } from '../screens/check_in_screen';
import { ReviewScreen } from '../screens/review_screen';
import { SettingsScreen } from '../screens/settings_screen';
import { TodayScreen } from '../screens/today_screen';
import { useTheme } from '../styles/design_tokens';
import type { OnboardingProfile } from '../types/onboarding';
import { scoresFromEntry } from '../utils/scores_from_entry';

type AppShellProps = {
  onboardingProfile: OnboardingProfile;
  profile: UserProfile;
  saveProfile: (profile: UserProfile) => Promise<void>;
};

type Overlay = 'breathing' | 'checkin' | null;

const AVATAR_SCALE = 0.12;

// Khung chính: 3 tab (Hôm nay, Trò chuyện, Nhìn lại). Check-in, bài thở và cài đặt mở toàn màn hình.
export function AppShell({ onboardingProfile, profile, saveProfile }: AppShellProps) {
  const { colors } = useTheme();
  const { deleteAccount, signOut, user } = useAuth();
  const { addEntry, clearAll, entries } = useMoodHistory();
  const [tab, setTab] = useState<TabKey>('today');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [settingsOrigin, setSettingsOrigin] = useState<{ x: number; y: number } | null>(null);
  const { height, width } = useWindowDimensions();
  const progress = useSharedValue(0);

  // Cài đặt phóng ra từ nút avatar và thu nhỏ về đúng chỗ đó khi đóng.
  const openSettings = (origin: { x: number; y: number }) => {
    setSettingsOrigin(origin);
    progress.value = withSpring(1, { damping: 20, stiffness: 170 });
  };
  const unmountSettings = () => setSettingsOrigin(null);
  const closeSettings = () => {
    progress.value = withTiming(0, { duration: 260, easing: Easing.in(Easing.cubic) }, (finished) => {
      if (finished) {
        runOnJS(unmountSettings)();
      }
    });
  };
  const settingsStyle = useAnimatedStyle(() => {
    const scale = AVATAR_SCALE + (1 - AVATAR_SCALE) * progress.value;
    const o = settingsOrigin ?? { x: width / 2, y: height / 2 };

    // Giữ điểm avatar đứng yên trong lúc phóng to: dịch = (gốc - tâm) * (1 - scale).
    return {
      borderRadius: 200 * (1 - Math.min(progress.value, 1)),
      opacity: Math.min(1, progress.value * 3),
      transform: [{ translateX: (o.x - width / 2) * (1 - scale) }, { translateY: (o.y - height / 2) * (1 - scale) }, { scale }],
    };
  });
  const displayName = profile.displayName ?? undefined;

  const handleComplete = useCallback(
    (scores: ScoreResult) => {
      addEntry(scores).catch(() => undefined);
    },
    [addEntry],
  );

  if (overlay === 'checkin') {
    return <CheckInScreen onComplete={handleComplete} onExit={() => setOverlay(null)} />;
  }

  if (overlay === 'breathing') {
    return <BreathingScreen onClose={() => setOverlay(null)} />;
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <View style={[styles.page, tab !== 'today' && styles.hidden]}>
        <TodayScreen
          displayName={displayName}
          entries={entries}
          onBreathe={() => setOverlay('breathing')}
          onCheckIn={() => setOverlay('checkin')}
          onOpenSettings={openSettings}
        />
      </View>
      <View style={[styles.page, tab !== 'chat' && styles.hidden]}>
        <ChatScreen displayName={displayName} profile={onboardingProfile} scores={scoresFromEntry(entries[0])} />
      </View>
      <View style={[styles.page, tab !== 'review' && styles.hidden]}>
        <ReviewScreen entries={entries} />
      </View>
      <TabBar active={tab} onChange={setTab} />
      {settingsOrigin ? (
        <Animated.View style={[styles.settings, { backgroundColor: colors.canvas }, settingsStyle]}>
          <SettingsScreen
            displayName={displayName}
            email={user?.email ?? undefined}
            onClearHistory={clearAll}
            onClose={closeSettings}
            onDeleteAccount={deleteAccount}
            onSaveName={(name) => saveProfile({ ...profile, displayName: name })}
            onSignOut={signOut}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  page: { flex: 1 },
  root: { flex: 1 },
  settings: { bottom: 0, left: 0, overflow: 'hidden', position: 'absolute', right: 0, top: 0 },
});
