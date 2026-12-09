import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useState } from 'react';

import { getSupabaseClient } from '../services/supabase';

export type UserProfile = {
  adultConfirmedAt: string;
  displayName: string | null;
};

type UserProfileRow = {
  adult_confirmed_at: string;
  display_name: string | null;
};

const STORAGE_PREFIX = '@solen_user_profile_v1';

export function useUserProfile(userId?: string) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [profile, setProfile] = useState<UserProfile | null>(null);

  useEffect(() => {
    let active = true;

    setIsLoaded(false);
    loadProfile(userId)
      .then((next) => active && setProfile(next))
      .finally(() => active && setIsLoaded(true));

    return () => {
      active = false;
    };
  }, [userId]);

  const save = useCallback(
    async (next: UserProfile) => {
      setProfile(next);
      await AsyncStorage.setItem(getStorageKey(userId), JSON.stringify(next));

      if (userId) {
        // Đồng bộ lên server là best-effort: thiếu mạng hay chưa chạy SQL không được chặn người dùng.
        await upsertRemote(userId, next).catch(() => undefined);
      }
    },
    [userId],
  );

  return { isLoaded, profile, save };
}

async function loadProfile(userId?: string) {
  const local = await loadLocal(userId);

  if (!userId) {
    return local;
  }

  try {
    const { data, error } = await getSupabaseClient()
      .from('user_profiles')
      .select('display_name, adult_confirmed_at')
      .eq('user_id', userId)
      .maybeSingle<UserProfileRow>();

    if (error) {
      return local;
    }

    if (data) {
      const remote = { adultConfirmedAt: data.adult_confirmed_at, displayName: data.display_name };
      await AsyncStorage.setItem(getStorageKey(userId), JSON.stringify(remote));
      return remote;
    }

    if (local) {
      await upsertRemote(userId, local).catch(() => undefined);
    }
  } catch {
    return local;
  }

  return local;
}

async function loadLocal(userId?: string) {
  const value = await AsyncStorage.getItem(getStorageKey(userId));

  if (!value) {
    return null;
  }

  try {
    const parsed = JSON.parse(value);

    return typeof parsed?.adultConfirmedAt === 'string' ? (parsed as UserProfile) : null;
  } catch {
    return null;
  }
}

async function upsertRemote(userId: string, profile: UserProfile) {
  const { error } = await getSupabaseClient().from('user_profiles').upsert(
    {
      adult_confirmed_at: profile.adultConfirmedAt,
      display_name: profile.displayName,
      updated_at: new Date().toISOString(),
      user_id: userId,
    },
    { onConflict: 'user_id' },
  );

  if (error) {
    throw new Error(error.message);
  }
}

function getStorageKey(userId?: string) {
  return `${STORAGE_PREFIX}:${userId ?? 'guest'}`;
}
