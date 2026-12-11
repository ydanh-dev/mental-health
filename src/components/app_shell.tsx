import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, Extrapolation, interpolate, runOnJS, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';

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

const MIN_SCALE = 0.12;
const zoomEase = Easing.bezier(0.4, 0, 0.2, 1);

// Khung chính: 3 tab (Hôm nay, Trò chuyện, Nhìn lại). Check-in, bài thở và cài đặt mở toàn màn hình.
export function AppShell({ onboardingProfile, profile, saveProfile }: AppShellProps) {
  const { colors } = useTheme();
  const { deleteAccount, signOut, user } = useAuth();
  const { addEntry, clearAll, entries } = useMoodHistory();
  const [tab, setTab] = useState<TabKey>('today');
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [settingsOrigin, setSettingsOrigin] = useState<{ x: number; y: number } | null>(null);
  const [isClosingSettings, setIsClosingSettings] = useState(false);
  const isClosingRef = useRef(false);
  const { height, width } = useWindowDimensions();
  const boxSize = Math.max(width, height);
  const reduceMotion = useReducedMotion();
  const progress = useSharedValue(0);

  // Phóng to từ avatar khi mở và thu gọn thành hình tròn quay về đúng tâm avatar khi đóng; dùng đường cong dịu và nhịp chậm để không bị giật.
  const openSettings = (origin: { x: number; y: number }) => {
    isClosingRef.current = false;
    setIsClosingSettings(false);
    progress.value = 0;
    setSettingsOrigin(origin);
  };

  useEffect(() => {
    if (!settingsOrigin || isClosingRef.current) {
      return;
    }

    let innerFrame = 0;
    const outerFrame = requestAnimationFrame(() => {
      innerFrame = requestAnimationFrame(() => {
        progress.value = withTiming(1, { duration: reduceMotion ? 200 : 460, easing: zoomEase });
      });
    });

    return () => {
      cancelAnimationFrame(outerFrame);
      if (innerFrame) {
        cancelAnimationFrame(innerFrame);
      }
    };
  }, [progress, reduceMotion, settingsOrigin]);

  const unmountSettings = () => {
    if (!isClosingRef.current) {
      return;
    }

    isClosingRef.current = false;
    setIsClosingSettings(false);
    setSettingsOrigin(null);
  };
  const closeSettings = () => {
    if (isClosingRef.current) {
      return;
    }

    isClosingRef.current = true;
    setIsClosingSettings(true);
    progress.value = withTiming(0, { duration: reduceMotion ? 160 : 420, easing: zoomEase }, (finished) => {
      if (finished) {
        runOnJS(unmountSettings)();
      }
    });
  };
  const settingsStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return { opacity: progress.value };
    }

    const scale = MIN_SCALE + (1 - MIN_SCALE) * progress.value;
    const o = settingsOrigin ?? { x: width / 2, y: height / 2 };
    const rest = 1 - progress.value;

    return {
      borderRadius: (boxSize / 2) * rest,
      opacity: interpolate(progress.value, [0, 0.22, 1], [0, 1, 1], Extrapolation.CLAMP),
      transform: [
        { translateX: (o.x - width / 2) * rest },
        { translateY: (o.y - height / 2) * rest },
        { scale },
      ],
    };
  });
  const settingsContentStyle = useAnimatedStyle(() => {
    if (reduceMotion) {
      return {};
    }

    return {
      opacity: interpolate(progress.value, [0, 0.2, 0.6, 1], [0, 0, 1, 1], Extrapolation.CLAMP),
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
        <Animated.View
          pointerEvents={isClosingSettings ? 'none' : 'auto'}
          style={[
            styles.settings,
            {
              backgroundColor: colors.canvas,
              height: boxSize,
              left: (width - boxSize) / 2,
              top: (height - boxSize) / 2,
              width: boxSize,
            },
            settingsStyle,
          ]}
        >
          <Animated.View style={[{ height, width }, settingsContentStyle]}>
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
  settings: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'absolute' },
});
