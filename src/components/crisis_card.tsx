import { Linking, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './app_button';
import { crisisContacts } from '../data/crisis_contacts';
import { radii, space, type, useTheme } from '../styles/design_tokens';

// Thẻ hỗ trợ khẩn cấp: chỉ hiện khi app phát hiện dấu hiệu nguy cơ. Không tự đóng, không bị animation che.
export function CrisisCard() {
  const { colors } = useTheme();

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[styles.card, { backgroundColor: colors.careSoft, borderColor: colors.care }]}
    >
      <Text style={[type.headline, { color: colors.ink }]}>Mình ở đây, và mong bạn được an toàn.</Text>
      <Text style={[type.callout, { color: colors.inkSoft }]}>
        Nếu bạn đang nghĩ đến việc kết thúc mọi thứ hoặc khó giữ mình ổn, hãy gọi một nơi có người thật lắng nghe ngay lúc này. Các số này là của bên khác, không phải của Solen.
      </Text>
      <View style={styles.actions}>
        {crisisContacts.map((contact) => (
          <AppButton
            key={contact.tel}
            label={contact.label}
            onPress={() => Linking.openURL(`tel:${contact.tel}`).catch(() => undefined)}
            variant={contact.primary ? 'primary' : 'secondary'}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  actions: { gap: space.xs },
  card: { borderRadius: radii.card, borderWidth: 1.5, gap: space.sm, padding: space.md },
});
