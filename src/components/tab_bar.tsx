import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';

export type TabKey = 'chat' | 'review' | 'today';

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: 'today', label: 'Hôm nay' },
  { key: 'chat', label: 'Trò chuyện' },
  { key: 'review', label: 'Nhìn lại' },
];

type TabBarProps = {
  active: TabKey;
  onChange: (tab: TabKey) => void;
};

export function TabBar({ active, onChange }: TabBarProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.bar, { backgroundColor: colors.surface }]}>
      {tabs.map((tab) => {
        const isActive = tab.key === active;
        const tint = isActive ? colors.brand : colors.inkSoft;

        return (
          <Pressable
            accessibilityLabel={tab.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isActive }}
            key={tab.key}
            onPress={() => {
              Haptics.selectionAsync().catch(() => undefined);
              onChange(tab.key);
            }}
            style={[styles.tab, isActive && { backgroundColor: colors.brandSoft }]}
          >
            <TabIcon color={tint} name={tab.key} />
            <Text style={[type.caption, { color: tint, fontFamily: isActive ? fonts.semibold : fonts.medium }]}>{tab.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function TabIcon({ color, name }: { color: string; name: TabKey }) {
  return (
    <Svg accessibilityElementsHidden fill="none" height={24} importantForAccessibility="no" viewBox="0 0 24 24" width={24}>
      {name === 'today' && (
        <>
          <Circle cx="12" cy="12" r="4" stroke={color} strokeWidth={1.8} />
          <Path d="M3 19h18" stroke={color} strokeLinecap="round" strokeWidth={1.8} />
        </>
      )}
      {name === 'chat' && (
        <Path d="M5 6.5A2.5 2.5 0 0 1 7.5 4h9A2.5 2.5 0 0 1 19 6.5v6a2.5 2.5 0 0 1-2.5 2.5H11l-4 3.5V15h-.5A2.5 2.5 0 0 1 4 12.5z" stroke={color} strokeLinejoin="round" strokeWidth={1.8} />
      )}
      {name === 'review' && (
        <>
          <Path d="M4 18a8 8 0 0 1 16 0" stroke={color} strokeLinecap="round" strokeWidth={1.8} />
          <Path d="M8 18a4 4 0 0 1 8 0" stroke={color} strokeLinecap="round" strokeWidth={1.8} />
          <Circle cx="12" cy="7" r="1.6" fill={color} />
        </>
      )}
    </Svg>
  );
}

const styles = StyleSheet.create({
  bar: {
    borderTopLeftRadius: radii.sheet,
    borderTopRightRadius: radii.sheet,
    elevation: 8,
    flexDirection: 'row',
    gap: space.xs,
    paddingBottom: space.md,
    paddingHorizontal: space.sm,
    paddingTop: space.xs,
    shadowColor: '#1F2A27',
    shadowOffset: { height: -4, width: 0 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
  },
  tab: { alignItems: 'center', borderRadius: radii.card, flex: 1, gap: 2, minHeight: 56, justifyContent: 'center', paddingVertical: 6 },
});
