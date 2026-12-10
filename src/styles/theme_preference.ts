import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';
import { Appearance } from 'react-native';

export type ThemePreference = 'dark' | 'light' | 'system';

const STORAGE_KEY = '@solen_theme_preference_v1';

function isPreference(value: unknown): value is ThemePreference {
  return value === 'dark' || value === 'light' || value === 'system';
}

// "system" trả quyền lại cho máy; sáng/tối ép giao diện của app bất kể cài đặt của máy.
export function applyThemePreference(preference: ThemePreference) {
  Appearance.setColorScheme(preference === 'system' ? 'unspecified' : preference);
}

export async function restoreThemePreference() {
  const stored = await AsyncStorage.getItem(STORAGE_KEY).catch(() => null);
  const preference = isPreference(stored) ? stored : 'system';

  applyThemePreference(preference);

  return preference;
}

export function useThemePreference() {
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => isPreference(stored) && setPreferenceState(stored))
      .catch(() => undefined);
  }, []);

  const setPreference = useCallback((next: ThemePreference) => {
    setPreferenceState(next);
    applyThemePreference(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
  }, []);

  return { preference, setPreference };
}
