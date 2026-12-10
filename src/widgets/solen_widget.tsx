import { HStack, Image, Text, VStack } from '@expo/ui/swift-ui';
import { aspectRatio, containerBackground, font, foregroundStyle, frame, lineLimit, multilineTextAlignment, padding, resizable } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

export type SolenWidgetProps = {
  image: string;
  lockImage: string;
  lockQuote: string;
  quote: string;
};

// Mọi thứ phải khai báo trong thân hàm: widget chạy trong runtime riêng, không thấy biến ngoài hàm.
const SolenWidget = (props: SolenWidgetProps, environment: WidgetEnvironment) => {
  'widget';

  const isDark = environment.colorScheme === 'dark';
  const ink = isDark ? '#F1E9CF' : '#2B3A35';
  const background = isDark ? '#12201C' : '#F6F4EE';
  const family = environment.widgetFamily;

  if (family === 'accessoryInline') {
    return <Text modifiers={[lineLimit(1)]}>{props.lockQuote}</Text>;
  }

  if (family === 'accessoryCircular') {
    return <Image uiImage={props.lockImage} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: 44, width: 44 })]} />;
  }

  if (family === 'accessoryRectangular') {
    return (
      <HStack spacing={8}>
        <Image uiImage={props.lockImage} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: 38, width: 38 })]} />
        <Text modifiers={[font({ size: 13, weight: 'medium' }), lineLimit(3)]}>{props.lockQuote}</Text>
      </HStack>
    );
  }

  if (family === 'systemMedium') {
    return (
      <HStack spacing={14} modifiers={[padding({ all: 4 }), containerBackground(background, 'widget')]}>
        <Image uiImage={props.image} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: 112, width: 112 })]} />
        <Text modifiers={[font({ size: 17, weight: 'medium' }), foregroundStyle(ink), lineLimit(5), multilineTextAlignment('leading')]}>
          {props.quote}
        </Text>
      </HStack>
    );
  }

  return (
    <VStack spacing={6} modifiers={[containerBackground(background, 'widget')]}>
      <Image uiImage={props.image} modifiers={[resizable(), aspectRatio({ contentMode: 'fit' }), frame({ height: 84, width: 84 })]} />
      <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(ink), lineLimit(3), multilineTextAlignment('center')]}>
        {props.quote}
      </Text>
    </VStack>
  );
};

export default createWidget<SolenWidgetProps>('SolenWidget', SolenWidget);
