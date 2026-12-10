import { Easing, ReduceMotion, ZoomIn, ZoomOut } from 'react-native-reanimated';

// Đường cong ease-out mạnh ở đầu, êm ở cuối (kiểu iOS/Material mới), không nảy.
export const easeOut = Easing.bezier(0.22, 1, 0.36, 1);
export const easeIn = Easing.bezier(0.5, 0, 0.75, 0);

// Mở: phóng nhẹ từ 96% lên 100% trong 280ms. Đóng: thu nhỏ lại trong 160ms.
const FROM = { opacity: 0, transform: [{ scale: 0.96 }] };

export const zoomIn = (delay = 0) =>
  ZoomIn.withInitialValues(FROM).delay(delay).duration(280).easing(easeOut).reduceMotion(ReduceMotion.System);

export const zoomOut = ZoomOut.duration(160).easing(easeIn).reduceMotion(ReduceMotion.System);
