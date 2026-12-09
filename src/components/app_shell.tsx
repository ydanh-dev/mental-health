import { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';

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

type Overlay = 'breathing' | 'checkin' | 'settings' | null;

// Khung chính: 3 tab (Hôm nay, Trò chuyện, Nhìn lại). Check-in, bài thở và cài đặt mở toàn màn hình.
export function AppShell({ onboardingProfile, profile, saveProfile }: AppShellProps) {
  const { colors } = useTheme();
  const { deleteAccount, signOut, user } = useAuth();
  const { addEntry, clearAll, entries } = useMoodHistory();
  const [tab, setTab] = useState<TabKey>('today');
  const [overlay, setOverlay] = useState<Overlay>(null);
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

  if (overlay === 'settings') {
    return (
      <SettingsScreen
        displayName={displayName}
        email={user?.email ?? undefined}
        onClearHistory={clearAll}
        onClose={() => setOverlay(null)}
        onDeleteAccount={deleteAccount}
        onSaveName={(name) => saveProfile({ ...profile, displayName: name })}
        onSignOut={signOut}
      />
    );
  }

  return (
    <View style={[styles.root, { backgroundColor: colors.canvas }]}>
      <View style={[styles.page, tab !== 'today' && styles.hidden]}>
        <TodayScreen
          displayName={displayName}
          entries={entries}
          onBreathe={() => setOverlay('breathing')}
          onCheckIn={() => setOverlay('checkin')}
          onOpenSettings={() => setOverlay('settings')}
        />
      </View>
      <View style={[styles.page, tab !== 'chat' && styles.hidden]}>
        <ChatScreen displayName={displayName} profile={onboardingProfile} scores={scoresFromEntry(entries[0])} />
      </View>
      <View style={[styles.page, tab !== 'review' && styles.hidden]}>
        <ReviewScreen entries={entries} />
      </View>
      <TabBar active={tab} onChange={setTab} />
    </View>
  );
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
  page: { flex: 1 },
  root: { flex: 1 },
});
