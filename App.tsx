import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  useFonts,
} from '@expo-google-fonts/be-vietnam-pro';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AppShell } from './src/components/app_shell';
import { LegalConsentGate } from './src/components/legal_consent_gate';
import { OnboardingGate } from './src/components/onboarding_gate';
import { ProfileGate } from './src/components/profile_gate';
import { AuthProvider, useAuth } from './src/hooks/use_auth';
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
