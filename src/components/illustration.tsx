import { SvgXml } from 'react-native-svg';

import { illustrations, type IllustrationName } from '../assets/illustrations';

type IllustrationProps = {
  label: string;
  name: IllustrationName;
};

// Hình trang trí: label để trình đọc màn hình mô tả ngắn, tránh đọc cả đường vẽ.
export function Illustration({ label, name }: IllustrationProps) {
  return (
    <SvgXml
      accessibilityLabel={label}
      accessibilityRole="image"
      accessible
      height="100%"
      width="100%"
      xml={illustrations[name]}
    />
  );
}
