import { useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';
import { PanGestureHandler } from 'react-native-gesture-handler';
import * as Haptics from 'expo-haptics';
import { colors, radius, spacing } from '../styles/theme';

const steps = [
  { id: 1, text: '5️⃣ Điều gì bạn đang nghe?' },
  { id: 2, text: '4️⃣ Những gì bạn cảm nhận qua da?' },
  { id: 3, text: '3️⃣ Những gì bạn đang thấy?' },
  { id: 4, text: '2️⃣ Những gì bạn có thể nghe?' },
  { id: 5, text: '1️⃣ Cảm giác nào đang hiện hữu?' },
];

export function GroundingSlide({ onComplete }: { onComplete: () => void }) {
  const translateX = useRef(new Animated.Value(0)).current;
  const screenWidth = Dimensions.get('window').width;
  const currentIndex = useRef(0);

  const handleGesture = Animated.event(
    [{ nativeEvent: { translationX: translateX } }],
    { useNativeDriver: true }
  );

  const onHandlerStateChange = ({ nativeEvent }: any) => {
    if (nativeEvent.oldState === 4) {
      const moved = nativeEvent.translationX;
      if (moved < -50 && currentIndex.current < steps.length - 1) {
        // swipe left → next
        currentIndex.current += 1;
        Haptics.selectionAsync();
      } else if (moved > 50 && currentIndex.current > 0) {
        // swipe right → previous
        currentIndex.current -= 1;
        Haptics.selectionAsync();
      }
      Animated.timing(translateX, {
        toValue: -currentIndex.current * screenWidth,
        duration: 200,
        useNativeDriver: true,
      }).start(() => {
        if (currentIndex.current === steps.length - 1) {
          onComplete();
        }
      });
    }
  };

  return (
    <View style={styles.wrapper}>
      <PanGestureHandler
        onGestureEvent={handleGesture}
        onHandlerStateChange={onHandlerStateChange}
      >
        <Animated.View
          style={[styles.slider, { transform: [{ translateX }] }]}
        >
          {steps.map(s => (
            <View key={s.id} style={styles.slide}>
              <Text style={styles.text}>{s.text}</Text>
            </View>
          ))}
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { height: 200, overflow: 'hidden' },
  slider: { flexDirection: 'row' },
  slide: {
    width: Dimensions.get('window').width - spacing.md * 2,
    marginHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    justifyContent: 'center',
    alignItems: 'center',
    padding: spacing.lg,
  },
  text: { fontSize: 18, fontWeight: '600', color: colors.textPrimary, textAlign: 'center' },
});
