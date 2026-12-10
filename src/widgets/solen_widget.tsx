import { AccessoryWidgetBackground, Button, HStack, Image, Label, Spacer, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  accessibilityLabel,
  aspectRatio,
  background,
  buttonStyle,
  containerBackground,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  lineSpacing,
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
  // Các biểu cảm và câu xoay vòng khi chạm vào nhân vật.
  pool: PoolItem[];
  quote: string;
  // Ảnh cho ba nút phản ứng nhanh trên widget cỡ vừa.
  reactImages: { heavy: string; ok: string; tired: string };
};

// Mọi thứ phải khai báo trong thân hàm: widget chạy trong runtime riêng, không thấy biến ngoài hàm.
const SolenWidget = (props: SolenWidgetProps, environment: WidgetEnvironment) => {
  'widget';

  // Bảng màu theo DESIGN.md: canvas kem + ink xanh đen (sáng), xanh sage dịu + kem (tối). Một màu nhấn: sage.
  const isDark = environment.colorScheme === 'dark';
  const canvas = isDark ? '#223A34' : '#F6F4EE';
  const ink = isDark ? '#F1EEE4' : '#1F2A27';
  const accent = isDark ? '#BFE3D8' : '#3D6B5E';
  const chip = isDark ? '#31504A' : '#D4EBE5';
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
  const react = (image: string, quote: string) => () => ({ ...props, image, quote });
  const art = (size: number) => (
    <Button target="poke" onPress={poke} modifiers={[buttonStyle('plain'), accessibilityLabel('Chạm để đổi biểu cảm')]}>
      <Image uiImage={props.image} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: size, width: size })]} />
    </Button>
  );
  const mood = (icon: 'sun.max.fill', label: string, target: string, image: string, quote: string) => (
    <Button target={target} onPress={react(image, quote)} modifiers={[buttonStyle('plain'), accessibilityLabel(label)]}>
      <Image systemName={icon} size={15} color={accent} modifiers={[frame({ height: 36, width: 36 }), background(chip, shapes.circle())]} />
    </Button>
  );

  if (family === 'systemMedium') {
    return (
      <HStack spacing={8} modifiers={[padding({ all: 12 }), containerBackground(canvas, 'widget'), open]}>
        {art(124)}
        <VStack alignment="leading" spacing={12}>
          <Text modifiers={[type(17, 'medium'), foregroundStyle(ink), lineLimit(4), lineSpacing(2), multilineTextAlignment('leading')]}>{props.quote}</Text>
          <HStack spacing={8}>
            {mood('sun.max.fill', 'Mình thấy ổn', 'ok', props.reactImages.ok, 'Vậy là tốt rồi, giữ nhịp này nhé.')}
            {mood('moon.zzz.fill' as 'sun.max.fill', 'Mình hơi mệt', 'tired', props.reactImages.tired, 'Nghỉ một chút đi, mình ở đây.')}
            {mood('cloud.rain.fill' as 'sun.max.fill', 'Lòng mình đang nặng', 'heavy', props.reactImages.heavy, 'Mình ngồi cạnh bạn nhé.')}
          </HStack>
        </VStack>
        <Spacer />
      </HStack>
    );
  }

  return (
    <VStack spacing={4} modifiers={[padding({ all: 12 }), containerBackground(canvas, 'widget'), open]}>
      {art(76)}
      <Text modifiers={[type(13, 'medium'), foregroundStyle(ink), lineLimit(3), lineSpacing(1), multilineTextAlignment('center')]}>{props.quote}</Text>
    </VStack>
  );
};

export default createWidget<SolenWidgetProps>('SolenWidget', SolenWidget);
