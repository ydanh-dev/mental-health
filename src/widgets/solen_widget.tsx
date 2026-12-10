import { AccessoryWidgetBackground, Button, HStack, Image, Label, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  background,
  buttonStyle,
  containerBackground,
  fixedSize,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  multilineTextAlignment,
  padding,
  resizable,
  shapes,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

type PoolItem = { image: string; quote: string };

export type SolenWidgetProps = {
  idx: number;
  image: string;
  lockQuote: string;
  lockSymbol: string;
  // Các biểu cảm và câu để xoay vòng khi chạm vào nhân vật.
  pool: PoolItem[];
  quote: string;
  // Ảnh cho ba nút phản ứng nhanh trên widget cỡ vừa.
  reactImages: { heavy: string; ok: string; tired: string };
};

// Mọi thứ phải khai báo trong thân hàm: widget chạy trong runtime riêng, không thấy biến ngoài hàm.
const SolenWidget = (props: SolenWidgetProps, environment: WidgetEnvironment) => {
  'widget';

  const isDark = environment.colorScheme === 'dark';
  const ink = isDark ? '#F6EBD3' : '#4A3426';
  const canvas = isDark ? '#2B3D37' : '#FBEBD6';
  const pill = isDark ? '#41584F' : '#F2D2AA';
  const family = environment.widgetFamily;
  const open = widgetURL('mentalhealth://');
  const rounded = (size: number, weight: 'medium' | 'semibold' | 'bold') => font({ design: 'rounded', size, weight });

  if (family === 'accessoryInline') {
    return <Label title={props.lockQuote} systemImage={props.lockSymbol as 'sun.max.fill'} modifiers={[lineLimit(1)]} />;
  }

  // Màn khoá bị iOS ép thành đơn sắc, nên dùng biểu tượng hệ thống thay vì ảnh nhân vật.
  if (family === 'accessoryCircular') {
    return (
      <ZStack>
        <AccessoryWidgetBackground />
        <Image systemName={props.lockSymbol as 'sun.max.fill'} size={26} />
      </ZStack>
    );
  }

  if (family === 'accessoryRectangular') {
    return (
      <HStack spacing={8} modifiers={[open]}>
        <Image systemName={props.lockSymbol as 'sun.max.fill'} size={28} />
        <Text modifiers={[rounded(14, 'semibold'), lineLimit(3), multilineTextAlignment('leading')]}>{props.lockQuote}</Text>
      </HStack>
    );
  }

  // Chạm vào nhân vật: đổi sang biểu cảm và câu kế tiếp trong pool.
  const poke = () => {
    const next = (props.idx + 1) % props.pool.length;

    return { ...props, idx: next, image: props.pool[next].image, quote: props.pool[next].quote };
  };
  const react = (image: string, quote: string) => () => ({ ...props, image, quote });
  const art = (size: number) => (
    <Button target="poke" onPress={poke} modifiers={[buttonStyle('plain')]}>
      <Image uiImage={props.image} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: size, width: size })]} />
    </Button>
  );
  const chip = (label: string, target: string, image: string, quote: string) => (
    <Button target={target} onPress={react(image, quote)} modifiers={[buttonStyle('plain')]}>
      <Text modifiers={[rounded(13, 'semibold'), foregroundStyle(ink), lineLimit(1), fixedSize(), padding({ horizontal: 12, vertical: 6 }), background(pill, shapes.capsule())]}>
        {label}
      </Text>
    </Button>
  );

  if (family === 'systemMedium') {
    return (
      <HStack spacing={6} modifiers={[padding({ all: 12 }), containerBackground(canvas, 'widget'), open]}>
        {art(128)}
        <VStack alignment="leading" spacing={10}>
          <Text modifiers={[rounded(18, 'bold'), foregroundStyle(ink), lineLimit(4), multilineTextAlignment('leading')]}>{props.quote}</Text>
          <HStack spacing={6}>
            {chip('Ổn', 'ok', props.reactImages.ok, 'Vậy là tốt rồi, giữ nhịp này nhé.')}
            {chip('Mệt', 'tired', props.reactImages.tired, 'Nghỉ một chút đi, mình ở đây.')}
            {chip('Nặng', 'heavy', props.reactImages.heavy, 'Mình ngồi cạnh bạn nhé.')}
          </HStack>
        </VStack>
      </HStack>
    );
  }

  return (
    <VStack spacing={2} modifiers={[padding({ all: 10 }), containerBackground(canvas, 'widget'), open]}>
      {art(100)}
      <Text modifiers={[rounded(13, 'bold'), foregroundStyle(ink), lineLimit(3), multilineTextAlignment('center')]}>{props.quote}</Text>
    </VStack>
  );
};

export default createWidget<SolenWidgetProps>('SolenWidget', SolenWidget);
