import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  useFonts,
} from '@expo-google-fonts/be-vietnam-pro';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef } from 'react';
import { StyleSheet, useColorScheme } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppShell } from './src/components/app_shell';
import { LegalConsentGate } from './src/components/legal_consent_gate';
import { OnboardingGate } from './src/components/onboarding_gate';
import { ProfileGate } from './src/components/profile_gate';
import { AuthProvider, useAuth } from './src/hooks/use_auth';
import { dark, light } from './src/styles/design_tokens';
import { easeOut } from './src/styles/motion_presets';
import { restoreThemePreference } from './src/styles/theme_preference';
import { AuthScreen } from './src/screens/auth_screen';

export default function App() {
  const [fontsLoaded] = useFonts({ BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_600SemiBold });

  useEffect(() => {
    restoreThemePreference();
  }, []);

  if (!fontsLoaded) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <StatusBar style="auto" />
        <AppContent />
        <ThemeVeil />
      </AuthProvider>
    </GestureHandlerRootView>
  );
}

function AppContent() {
  const { isLoading, session } = useAuth();

  if (isLoading && !session) {
    return null;
  }

  if (!session) {
    return <AuthScreen />;
  }

  // Thứ tự: đăng nhập, hồ sơ (tên, 18+), "Nói thật", mục tiêu, rồi khung chính 3 tab.
  return (
    <ProfileGate>
      {(profile, saveProfile) => (
        <LegalConsentGate>
          <OnboardingGate>
            {(onboardingProfile) => (
              <AppShell onboardingProfile={onboardingProfile} profile={profile} saveProfile={saveProfile} />
            )}
          </OnboardingGate>
        </LegalConsentGate>
      )}
    </ProfileGate>
  );
}

// Đổi sáng/tối: phủ màu nền của giao diện cũ rồi tan dần trong 450ms, thay vì đổi cái một.
function ThemeVeil() {
  const scheme = useColorScheme();
  const previous = useRef(scheme);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (previous.current === scheme) {
      return;
    }

    previous.current = scheme;
    opacity.value = 1;
    opacity.value = withTiming(0, { duration: 450, easing: easeOut });
  }, [opacity, scheme]);

  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));

  return <Animated.View pointerEvents="none" style={[styles.veil, { backgroundColor: previous.current === 'dark' ? dark.canvas : light.canvas }, style]} />;
}

const styles = StyleSheet.create({
  veil: { bottom: 0, left: 0, position: 'absolute', right: 0, top: 0 },
});
