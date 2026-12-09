import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform, SafeAreaView, StatusBar, StyleSheet, Text, View } from 'react-native';

import { AnimatedIllustration } from '../components/animated_illustration';
import { AppButton } from '../components/app_button';
import { placeholderContent as content } from '../data/placeholder_content';
import { useAuth } from '../hooks/use_auth';
import { getSupabaseClient } from '../services/supabase';
import { space, type, useIllustrationHeight, useTheme } from '../styles/design_tokens';

type RebuildPlaceholderScreenProps = {
  displayName?: string;
};

// Màn giữ chỗ: app dừng ở đây cho tới khi các màn tiếp theo được làm lại. Bỏ file này khi có trang chủ mới.
export function RebuildPlaceholderScreen({ displayName }: RebuildPlaceholderScreenProps) {
  const { colors } = useTheme();
  const { signOut, user } = useAuth();
  const height = useIllustrationHeight();

  // Chỉ để dev thử lại luồng từ đầu: xoá dữ liệu local và hồ sơ/đồng ý trên server của chính tài khoản này.
  const resetForDev = async () => {
    if (user?.id) {
      const client = getSupabaseClient();

      await Promise.all([
        client.from('user_profiles').delete().eq('user_id', user.id),
        client.from('legal_consents').delete().eq('user_id', user.id),
      ]).catch(() => undefined);
    }

    await AsyncStorage.clear().catch(() => undefined);
    signOut();
  };

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: colors.canvas }]}>
      <View style={styles.content}>
        <AnimatedIllustration height={height} label="Một người ngồi thiền, bình tĩnh" name="welcome" />

        <View style={styles.copy}>
          <Text accessibilityRole="header" style={[type.title, { color: colors.ink }]}>
            {content.greeting(displayName)}
          </Text>
          <Text style={[type.headline, { color: colors.ink }]}>{content.title}</Text>
          <Text style={[type.body, { color: colors.inkSoft }]}>{content.body}</Text>
        </View>

        <View style={styles.actions}>
          <AppButton label={content.signOut} onPress={signOut} variant="secondary" />
          {__DEV__ && <AppButton label={content.reset} onPress={resetForDev} variant="ghost" />}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.sm },
  content: {
    flex: 1,
    gap: space.lg,
    justifyContent: 'space-between',
    paddingBottom: space.lg,
    paddingHorizontal: space.screen,
    paddingTop: Platform.OS === 'android' ? (StatusBar.currentHeight ?? 0) + space.md : space.md,
  },
  copy: { gap: space.xs },
  screen: { flex: 1 },
});
