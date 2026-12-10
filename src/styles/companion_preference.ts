import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSyncExternalStore } from 'react';

import type { Companion } from '../data/home_figures';

const STORAGE_KEY = '@solen_companion_v1';
const VALID: Companion[] = ['cloud', 'moon', 'random', 'sprout', 'sun', 'sunface'];

let current: Companion = 'random';
const listeners = new Set<() => void>();

const emit = () => listeners.forEach((listener) => listener());

// Đọc lựa chọn đã lưu một lần khi app khởi động. Chia sẻ qua store nhỏ để Home đổi ngay khi Hồ sơ chọn.
AsyncStorage.getItem(STORAGE_KEY)
  .then((stored) => {
    if (VALID.includes(stored as Companion)) {
      current = stored as Companion;
      emit();
    }
  })
  .catch(() => undefined);

export function setCompanion(next: Companion) {
  current = next;
  emit();
  AsyncStorage.setItem(STORAGE_KEY, next).catch(() => undefined);
}

export function useCompanion() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);

      return () => listeners.delete(listener);
    },
    () => current,
    () => current,
  );
}
