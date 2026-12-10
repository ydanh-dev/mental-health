import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { easeOut } from '../styles/motion_presets';
import Svg, { Circle, Path } from 'react-native-svg';

import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';

const PADDING = 6;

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
  const [slot, setSlot] = useState(0);
  const index = tabs.findIndex((tab) => tab.key === active);
  const x = useSharedValue(index);

  useEffect(() => {
    x.value = withTiming(index, { duration: 280, easing: easeOut });
  }, [index, x]);

  // Viên pill trượt giữa các ô bằng nhau, nên không có phần nào đổi kích thước hay nhảy bố cục.
  const pillStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value * slot }] }));

  return (
    <View style={styles.wrap}>
      <View
        onLayout={(event) => setSlot((event.nativeEvent.layout.width - PADDING * 2) / tabs.length)}
        style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.line }]}
      >
        {slot > 0 ? <Animated.View style={[styles.pill, { backgroundColor: colors.brandSoft, width: slot }, pillStyle]} /> : null}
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
              style={styles.tab}
            >
              <TabIcon color={tint} name={tab.key} />
              <Text numberOfLines={1} style={[type.caption, { color: tint, fontFamily: isActive ? fonts.semibold : fonts.medium }]}>
                {tab.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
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
    alignItems: 'center',
    borderRadius: radii.pill,
    borderWidth: 1,
    elevation: 10,
    flexDirection: 'row',
    padding: PADDING,
    shadowColor: '#1F2A27',
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
  },
  pill: { borderRadius: radii.pill, bottom: PADDING, left: PADDING, position: 'absolute', top: PADDING },
  tab: { alignItems: 'center', flex: 1, gap: 2, height: 56, justifyContent: 'center' },
  wrap: { paddingBottom: space.lg + 4, paddingHorizontal: space.screen, paddingTop: space.xs },
});
