import { Linking, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './app_button';
import { crisisContacts } from '../data/crisis_contacts';
import { radii, space, type, useTheme } from '../styles/design_tokens';

// Thẻ hỗ trợ khẩn cấp gọn: chỉ hiện khi app phát hiện dấu hiệu nguy cơ. Không tự đóng, không bị animation che.
export function CrisisCard() {
  const { colors } = useTheme();

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[styles.card, { backgroundColor: colors.careSoft, borderColor: colors.care }]}
    >
      <Text style={[type.callout, { color: colors.ink }]}>
        Nếu bạn đang nghĩ đến chuyện làm đau mình, hãy gọi người thật ngay. Các số này của bên khác, không phải của Solen.
      </Text>
      <View style={styles.actions}>
        {crisisContacts.map((contact) => (
          <View key={contact.tel} style={styles.action}>
            <AppButton
              label={contact.label.replace('Gọi ', '').replace('Cấp cứu ', 'Cấp cứu ')}
              onPress={() => Linking.openURL(`tel:${contact.tel}`).catch(() => undefined)}
              size="small"
              variant={contact.primary ? 'primary' : 'secondary'}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  action: { flex: 1 },
  actions: { flexDirection: 'row', gap: space.xs },
  card: { borderRadius: radii.card, borderWidth: 1, gap: space.sm, padding: space.sm + 2 },
});
