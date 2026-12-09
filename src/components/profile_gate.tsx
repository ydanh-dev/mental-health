import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { useAuth } from '../hooks/use_auth';
import { useUserProfile, type UserProfile } from '../hooks/use_user_profile';
import { ProfileSetupScreen } from '../screens/profile_setup_screen';
import { useTheme } from '../styles/design_tokens';
import { normalizeDisplayName } from '../utils/display_name';

type ProfileGateProps = {
  children: (profile: UserProfile) => ReactNode;
};

// Sau khi đăng nhập và đồng ý điều khoản: hỏi cách gọi và xác nhận 18+ một lần, rồi mới vào app.
export function ProfileGate({ children }: ProfileGateProps) {
  const { colors } = useTheme();
  const { signOut, user } = useAuth();
  const { isLoaded, profile, save } = useUserProfile(user?.id);
  const [minorFlag, setMinorFlag] = useState<boolean | null>(null);
  const minorKey = `@solen_minor_declared_v1:${user?.id ?? 'guest'}`;

  useEffect(() => {
    AsyncStorage.getItem(minorKey)
      .then((value) => setMinorFlag(value === '1'))
      .catch(() => setMinorFlag(false));
  }, [minorKey]);

  const declareMinor = useCallback(() => {
    AsyncStorage.setItem(minorKey, '1').catch(() => undefined);
  }, [minorKey]);

  const clearMinor = useCallback(() => {
    AsyncStorage.removeItem(minorKey).catch(() => undefined);
  }, [minorKey]);

  if (!isLoaded || minorFlag === null) {
    return <View style={{ backgroundColor: colors.canvas, flex: 1 }} />;
  }

  if (!profile) {
    return (
      <ProfileSetupScreen
        initialName={getInitialName(user?.user_metadata)}
        initialStep={minorFlag ? 'minor' : 'name'}
        onComplete={save}
        onMinorCleared={clearMinor}
        onMinorDeclared={declareMinor}
        onSignOut={signOut}
      />
    );
  }

  return <>{children(profile)}</>;
}

function getInitialName(metadata?: Record<string, unknown>) {
  const given = typeof metadata?.given_name === 'string' ? metadata.given_name : '';
  const full = typeof metadata?.full_name === 'string' ? metadata.full_name : typeof metadata?.name === 'string' ? metadata.name : '';

  return normalizeDisplayName(given || full.split(' ').slice(-1)[0] || '');
}
