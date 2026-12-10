import { StyleSheet, View } from 'react-native';

import { TypingDots } from './typing_dots';
import { useTheme } from '../styles/design_tokens';

// Màn chờ ngắn khi app đang nạp hồ sơ: ba chấm nhịp chậm thay cho màn trống.
export function ScreenLoader() {
  const { colors } = useTheme();

  return (
    <View style={[styles.box, { backgroundColor: colors.canvas }]}>
      <TypingDots />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', flex: 1, justifyContent: 'center' },
});
