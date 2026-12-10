import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { runOnJS, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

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
import { easeIn, easeOut } from '../styles/motion_presets';
import type { OnboardingProfile } from '../types/onboarding';
import { syncWidget } from '../widgets/sync_widget';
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
    progress.value = withTiming(1, { duration: 380, easing: easeOut });
  };
  const unmountSettings = () => setSettingsOrigin(null);
  const closeSettings = () => {
    progress.value = withTiming(0, { duration: 280, easing: easeIn }, (finished) => {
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

  useEffect(() => {
    syncWidget(entries).catch(() => undefined);
  }, [entries]);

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
      <View style={styles.pages}>
      <TabPage active={tab === 'today'}>
        <TodayScreen
          displayName={displayName}
          entries={entries}
          onBreathe={() => setOverlay('breathing')}
          onCheckIn={() => setOverlay('checkin')}
          onOpenSettings={openSettings}
        />
      </TabPage>
      <TabPage active={tab === 'chat'}>
        <ChatScreen displayName={displayName} profile={onboardingProfile} scores={scoresFromEntry(entries[0])} />
      </TabPage>
      <TabPage active={tab === 'review'}>
        <ReviewScreen entries={entries} />
      </TabPage>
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

// Trang của một tab: chuyển tab thì trang cũ mờ đi và trượt xuống nhẹ, trang mới hiện lên từ dưới 10px. Giữ nguyên state vì không unmount.
function TabPage({ active, children }: { active: boolean; children: ReactNode }) {
  const progress = useSharedValue(active ? 1 : 0);
  const [isVisible, setIsVisible] = useState(active);
  const hide = () => setIsVisible(false);

  useEffect(() => {
    if (active) {
      setIsVisible(true);
      progress.value = withTiming(1, { duration: 260, easing: easeOut });
    } else {
      progress.value = withTiming(0, { duration: 160, easing: easeIn }, (finished) => {
        if (finished) {
          runOnJS(hide)();
        }
      });
    }
  }, [active, progress]);

  const style = useAnimatedStyle(() => ({ opacity: progress.value, transform: [{ translateY: (1 - progress.value) * 10 }] }));

  return (
    <Animated.View pointerEvents={active ? 'auto' : 'none'} style={[styles.page, style, !isVisible && styles.hidden]}>
      {children}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  pages: { flex: 1 },
  page: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
  root: { flex: 1 },
  settings: { bottom: 0, left: 0, overflow: 'hidden', position: 'absolute', right: 0, top: 0 },
});
