import { ReduceMotion, ZoomIn, ZoomOut } from 'react-native-reanimated';

// Mở: phóng nhẹ từ 92% lên 100% theo spring. Đóng: thu nhỏ lại, không chỉ mờ đi.
const FROM = { opacity: 0, transform: [{ scale: 0.92 }] };

export const zoomIn = (delay = 0) =>
  ZoomIn.withInitialValues(FROM).delay(delay).springify().damping(16).stiffness(180).reduceMotion(ReduceMotion.System);

export const zoomOut = ZoomOut.duration(160).reduceMotion(ReduceMotion.System);

