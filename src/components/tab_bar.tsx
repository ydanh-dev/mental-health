import * as Haptics from 'expo-haptics';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, LinearTransition, useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { fonts, radii, space, type, useTheme } from '../styles/design_tokens';
import { easeOut } from '../styles/motion_presets';

const PADDING = 6;
const ACTIVE_RATIO = 0.5;
const INACTIVE_RATIO = (1 - ACTIVE_RATIO) / 2;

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
  const reduceMotion = useReducedMotion();
  const [innerWidth, setInnerWidth] = useState(0);
  const index = tabs.findIndex((tab) => tab.key === active);
  const activeIndex = useSharedValue(index);

  useEffect(() => {
    activeIndex.value = reduceMotion ? index : withTiming(index, { duration: 260, easing: easeOut });
  }, [activeIndex, index, reduceMotion]);

  const activeWidth = innerWidth * ACTIVE_RATIO;
  const inactiveWidth = innerWidth * INACTIVE_RATIO;

  // Viên pill trượt sang vị trí ô đang mở rộng; tổng độ rộng luôn không đổi (50% active + 25% + 25% inactive).
  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: activeIndex.value * inactiveWidth }],
  }));

  const slotTransition = reduceMotion ? undefined : LinearTransition.duration(260).easing(easeOut);

  return (
    <View style={styles.wrap}>
      <View
        onLayout={(event) => setInnerWidth(Math.max(0, event.nativeEvent.layout.width - PADDING * 2))}
        style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.line }]}
      >
        {innerWidth > 0 ? <Animated.View style={[styles.pill, { backgroundColor: colors.brandSoft, width: activeWidth }, pillStyle]} /> : null}
        {tabs.map((tab) => {
          const isActive = tab.key === active;
          const tint = isActive ? colors.brand : colors.inkSoft;

          return (
            <Animated.View key={tab.key} layout={slotTransition} style={{ flex: isActive ? 2 : 1 }}>
              <Pressable
                accessibilityLabel={tab.label}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => undefined);
                  onChange(tab.key);
                }}
                style={styles.tab}
              >
                <TabIcon color={tint} name={tab.key} />
                {isActive ? (
                  <Animated.Text
                    entering={reduceMotion ? undefined : FadeIn.delay(60).duration(180)}
                    maxFontSizeMultiplier={1.2}
                    numberOfLines={1}
                    style={[type.callout, styles.label, { color: tint, fontFamily: fonts.semibold }]}
                  >
                    {tab.label}
                  </Animated.Text>
                ) : null}
              </Pressable>
            </Animated.View>
          );
        })}
      </View>
    </View>
  );
}

function TabIcon({ color, name }: { color: string; name: TabKey }) {
  return (
    <Svg accessibilityElementsHidden fill="none" height={22} importantForAccessibility="no" viewBox="0 0 24 24" width={22}>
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
    minHeight: 64,
    padding: PADDING,
    shadowColor: '#1F2A27',
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
  },
  label: { marginLeft: space.xs },
  pill: { borderRadius: radii.pill, bottom: PADDING, left: PADDING, position: 'absolute', top: PADDING },
  tab: { alignItems: 'center', flexDirection: 'row', height: 52, justifyContent: 'center', paddingHorizontal: space.xs },
  wrap: { paddingBottom: space.lg + 4, paddingHorizontal: space.screen, paddingTop: space.xs },
});
