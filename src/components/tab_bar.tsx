import * as Haptics from 'expo-haptics';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { easeOut, zoomIn, zoomOut } from '../styles/motion_presets';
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
    <View style={styles.wrap}>
      <View style={[styles.bar, { backgroundColor: colors.surface, borderColor: colors.line }]}>
        {tabs.map((tab) => {
          const isActive = tab.key === active;
          const tint = isActive ? colors.brand : colors.inkSoft;

          return (
            <Animated.View
              key={tab.key}
              layout={LinearTransition.duration(260).easing(easeOut).reduceMotion(ReduceMotion.System)}
              style={[styles.item, { flexGrow: isActive ? 2.2 : 1 }]}
            >
              <Pressable
                accessibilityLabel={tab.label}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
                onPress={() => {
                  Haptics.selectionAsync().catch(() => undefined);
                  onChange(tab.key);
                }}
                style={[styles.tab, isActive && { backgroundColor: colors.brandSoft }]}
              >
                <TabIcon color={tint} name={tab.key} />
                {isActive ? (
                  <Animated.Text
                    entering={zoomIn()}
                    exiting={zoomOut}
                    numberOfLines={1}
                    style={[type.caption, { color: colors.brand, fontFamily: fonts.semibold }]}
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
    gap: 4,
    padding: 6,
    shadowColor: '#1F2A27',
    shadowOffset: { height: 8, width: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
  },
  item: { flexBasis: 0 },
  tab: {
    alignItems: 'center',
    borderRadius: radii.pill,
    flexDirection: 'row',
    gap: space.xs,
    height: 52,
    justifyContent: 'center',
    paddingHorizontal: space.sm,
  },
  wrap: { paddingBottom: space.lg + 4, paddingHorizontal: space.screen, paddingTop: space.xs },
});
