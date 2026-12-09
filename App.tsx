import { StatusBar } from 'expo-status-bar';

import { LegalConsentGate } from './src/components/legal_consent_gate';
import { ProfileGate } from './src/components/profile_gate';
import { AuthProvider, useAuth } from './src/hooks/use_auth';
import { AuthScreen } from './src/screens/auth_screen';
import { RebuildPlaceholderScreen } from './src/screens/rebuild_placeholder_screen';

export default function App() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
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

  // Thứ tự: đăng nhập, hồ sơ (tên, 18+), điều khoản "Nói thật". Các màn cũ (trang chủ...) chưa nối lại cho tới khi được làm lại.
  return (
    <ProfileGate>
      {(profile) => (
        <LegalConsentGate>
          <RebuildPlaceholderScreen displayName={profile.displayName ?? undefined} />
        </LegalConsentGate>
      )}
    </ProfileGate>
  );
}
