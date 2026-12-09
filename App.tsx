import {
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  useFonts,
} from '@expo-google-fonts/be-vietnam-pro';
import { StatusBar } from 'expo-status-bar';

import { AppShell } from './src/components/app_shell';
import { LegalConsentGate } from './src/components/legal_consent_gate';
import { OnboardingGate } from './src/components/onboarding_gate';
import { ProfileGate } from './src/components/profile_gate';
import { AuthProvider, useAuth } from './src/hooks/use_auth';
import { AuthScreen } from './src/screens/auth_screen';

export default function App() {
  const [fontsLoaded] = useFonts({ BeVietnamPro_400Regular, BeVietnamPro_500Medium, BeVietnamPro_600SemiBold });

  if (!fontsLoaded) {
    return null;
  }

  return (
    <AuthProvider>
      <StatusBar style="auto" />
      <AppContent />
    </AuthProvider>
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
