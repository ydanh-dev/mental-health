import { AccessoryWidgetBackground, Button, HStack, Image, Label, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  aspectRatio,
  buttonStyle,
  containerBackground,
  containerRelativeFrame,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  lineSpacing,
  multilineTextAlignment,
  offset,
  padding,
  resizable,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type PoolItem = { image: string; quote: string };

export type SolenWidgetProps = {
  idx: number;
  image: string;
  lockQuote: string;
  lockSymbol: string;
  // Các biểu cảm và câu xoay vòng khi chạm vào nhân vật.
  pool: PoolItem[];
  quote: string;
  // Khung cảnh nền theo giờ (bình minh, ban ngày, hoàng hôn, đêm), mỗi cỡ widget một ảnh.
  sceneImages: { medium: string; small: string };
  sceneName: 'dawn' | 'day' | 'dusk' | 'night';
};

// Mọi thứ phải khai báo trong thân hàm: widget chạy trong runtime riêng, không thấy biến ngoài hàm.
const SolenWidget = (props: SolenWidgetProps, environment: WidgetEnvironment) => {
  'widget';

  // Màu chữ và màu nền dự phòng theo khung cảnh, lấy từ bảng màu của app.
  const night = props.sceneName === 'night';
  const ink = night ? '#F1E9CF' : props.sceneName === 'dusk' ? '#3B2A1F' : '#1F2A27';
  const sky = { dawn: '#F8CFB2', day: '#F6F4EE', dusk: '#EDAE86', night: '#38594F' }[props.sceneName];
  const family = environment.widgetFamily;
  const open = widgetURL('mentalhealth://');
  // Chữ bo tròn của iOS, chỉ dùng độ đậm 500 và 600 như luật của app.
  const type = (size: number, weight: 'medium' | 'semibold') => font({ design: 'rounded', size, weight });
  const symbol = props.lockSymbol as 'sun.max.fill';

  if (family === 'accessoryInline') {
    return <Label title={props.lockQuote} systemImage={symbol} modifiers={[lineLimit(1)]} />;
  }

  // Màn khoá bị iOS ép thành đơn sắc, nên dùng biểu tượng hệ thống thay vì ảnh nhân vật.
  if (family === 'accessoryCircular') {
    return (
      <ZStack>
        <AccessoryWidgetBackground />
        <Image systemName={symbol} size={26} />
      </ZStack>
    );
  }

  if (family === 'accessoryRectangular') {
    return (
      <VStack alignment="leading" spacing={2} modifiers={[open]}>
        <HStack spacing={4}>
          <Image systemName={symbol} size={11} />
          <Text modifiers={[type(12, 'semibold')]}>Solen</Text>
        </HStack>
        <Text modifiers={[type(14, 'medium'), lineLimit(2), multilineTextAlignment('leading')]}>{props.lockQuote}</Text>
      </VStack>
    );
  }

  // Chạm vào nhân vật: đổi sang biểu cảm và câu kế tiếp trong pool.
  const poke = () => {
    const next = (props.idx + 1) % props.pool.length;

    return { ...props, idx: next, image: props.pool[next].image, quote: props.pool[next].quote };
  };
  // Nhân vật ngồi trên đồi và tràn nhẹ ra mép dưới, để cảm giác đang ở trong khung cảnh.
  const character = (size: number, x: number, y: number) => (
    <Button target="poke" onPress={poke} modifiers={[buttonStyle('plain'), accessibilityLabel('Chạm để đổi biểu cảm'), offset({ x, y })]}>
      <Image uiImage={props.image} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: size, width: size })]} />
    </Button>
  );
  const scene = (uri: string) => (
    <Image uiImage={uri} modifiers={[resizable(), aspectRatio({ contentMode: 'fill' }), containerRelativeFrame({ axes: 'both' })]} />
  );

  if (family === 'systemMedium') {
    return (
      <ZStack modifiers={[containerBackground(sky, 'widget'), open]}>
        {scene(props.sceneImages.medium)}
        <HStack spacing={0} modifiers={[padding({ bottom: 14, leading: 18, top: 16 })]}>
          <Text modifiers={[type(21, 'semibold'), foregroundStyle(ink), lineLimit(4), lineSpacing(2), multilineTextAlignment('leading'), frame({ alignment: 'leading', maxWidth: 176 })]}>
            {props.quote}
          </Text>
          <Spacer />
          <VStack>
            <Spacer />
            {character(140, 12, 14)}
          </VStack>
        </HStack>
      </ZStack>
    );
  }

  return (
    <ZStack modifiers={[containerBackground(sky, 'widget'), open]}>
      {scene(props.sceneImages.small)}
      <VStack alignment="leading" spacing={0} modifiers={[padding({ leading: 14, top: 14 })]}>
        <Text modifiers={[type(14, 'semibold'), foregroundStyle(ink), lineLimit(4), lineSpacing(1), multilineTextAlignment('leading'), frame({ alignment: 'leading', maxWidth: 126 })]}>
          {props.quote}
        </Text>
        <Spacer />
        <HStack modifiers={[frame({ height: 56 })]}>
          <Spacer />
          {character(80, 6, -6)}
        </HStack>
      </VStack>
    </ZStack>
  );
};

export default createWidget<SolenWidgetProps>('SolenWidget', SolenWidget);
