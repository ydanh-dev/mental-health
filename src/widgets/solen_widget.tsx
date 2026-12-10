import { AccessoryWidgetBackground, Button, HStack, Image, Label, Text, VStack, ZStack } from '@expo/ui/swift-ui';
import {
  aspectRatio,
  buttonStyle,
  containerBackground,
  controlSize,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  multilineTextAlignment,
  padding,
  resizable,
  widgetURL,
} from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type SolenWidgetProps = {
  image: string;
  lockQuote: string;
  lockSymbol: string;
  quote: string;
  // Ảnh dùng cho ba nút phản ứng nhanh trên widget cỡ vừa.
  reactImages: { heavy: string; ok: string; tired: string };
};

// Mọi thứ phải khai báo trong thân hàm: widget chạy trong runtime riêng, không thấy biến ngoài hàm.
const SolenWidget = (props: SolenWidgetProps, environment: WidgetEnvironment) => {
  'widget';

  const isDark = environment.colorScheme === 'dark';
  const ink = isDark ? '#F1E9CF' : '#2B3A35';
  const background = isDark ? '#12201C' : '#F6F4EE';
  const family = environment.widgetFamily;
  const open = widgetURL('mentalhealth://');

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
        <Text modifiers={[font({ size: 14, weight: 'semibold' }), lineLimit(3), multilineTextAlignment('leading')]}>{props.lockQuote}</Text>
      </HStack>
    );
  }

  const react = (image: string, quote: string) => () => ({ ...props, image, quote });

  if (family === 'systemMedium') {
    return (
      <HStack spacing={4} modifiers={[padding({ all: 10 }), containerBackground(background, 'widget'), open]}>
        <Image uiImage={props.image} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: 132, width: 132 })]} />
        <VStack alignment="leading" spacing={10}>
          <Text modifiers={[font({ size: 18, weight: 'semibold' }), foregroundStyle(ink), lineLimit(4), multilineTextAlignment('leading')]}>
            {props.quote}
          </Text>
          <HStack spacing={6}>
            <Button label="Ổn" target="ok" onPress={react(props.reactImages.ok, 'Vậy là tốt rồi, giữ nhịp này nhé.')} modifiers={[buttonStyle('bordered'), controlSize('small')]} />
            <Button label="Hơi mệt" target="tired" onPress={react(props.reactImages.tired, 'Nghỉ một chút đi, mình ở đây.')} modifiers={[buttonStyle('bordered'), controlSize('small')]} />
            <Button label="Nặng lòng" target="heavy" onPress={react(props.reactImages.heavy, 'Mình ngồi cạnh bạn nhé.')} modifiers={[buttonStyle('bordered'), controlSize('small')]} />
          </HStack>
        </VStack>
      </HStack>
    );
  }

  return (
    <VStack spacing={2} modifiers={[padding({ all: 8 }), containerBackground(background, 'widget'), open]}>
      <Image uiImage={props.image} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: 104, width: 104 })]} />
      <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(ink), lineLimit(3), multilineTextAlignment('center')]}>
        {props.quote}
      </Text>
    </VStack>
  );
};

export default createWidget<SolenWidgetProps>('SolenWidget', SolenWidget);
