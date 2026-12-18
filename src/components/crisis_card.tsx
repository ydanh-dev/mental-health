import { Linking, StyleSheet, Text, View } from 'react-native';

import { AppButton } from './app_button';
import { crisisCardContent, type CrisisCardVariant } from '../data/crisis_contacts';
import { radii, space, type, useTheme } from '../styles/design_tokens';

type CrisisCardProps = {
  variant?: CrisisCardVariant;
};

// Thẻ hỗ trợ khẩn cấp gọn theo ngữ cảnh Việt Nam: chỉ hiện khi app phát hiện dấu hiệu nguy cơ. Không tự đóng, không bị animation che.
export function CrisisCard({ variant = 'crisis' }: CrisisCardProps) {
  const { colors } = useTheme();
  const { contacts, message } = crisisCardContent[variant];

  return (
    <View
      accessibilityLiveRegion="polite"
      accessibilityRole="alert"
      style={[styles.card, { backgroundColor: colors.careSoft, borderColor: colors.care }]}
    >
      <Text style={[type.callout, { color: colors.ink }]}>{message}</Text>
      <View style={styles.actions}>
        {contacts.map((contact) => (
          <View key={contact.tel} style={styles.action}>
            <AppButton
              label={contact.label}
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
  action: { flexGrow: 1, minWidth: 132 },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs },
  card: { borderRadius: radii.card, borderWidth: 1, gap: space.sm, padding: space.sm + 2 },
});
