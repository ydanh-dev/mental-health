import { useColorScheme, useWindowDimensions } from 'react-native';

// Token mới theo DESIGN.md. theme.ts cũ còn tồn tại cho các màn chưa làm lại; xoá khi làm lại xong toàn bộ.

export type ThemeColors = {
  brand: string;
  brandMid: string;
  brandSoft: string;
  canvas: string;
  care: string;
  careSoft: string;
  dawn: string;
  ink: string;
  inkFaint: string;
  inkSoft: string;
  line: string;
  onBrand: string;
  surface: string;
};

export const light: ThemeColors = {
  brand: '#3D6B5E',
  brandMid: '#7BB5A5',
  brandSoft: '#D4EBE5',
  canvas: '#F6F4EE',
  care: '#B4533A',
  careSoft: '#FBE9E2',
  dawn: '#E9A97A',
  ink: '#1F2A27',
  inkFaint: '#7C8A86',
  inkSoft: '#55635F',
  line: '#A8D0C5',
  onBrand: '#FFFFFF',
  surface: '#FFFFFF',
};

export const dark: ThemeColors = {
  brand: '#7BB5A5',
  brandMid: '#5A9A8A',
  brandSoft: '#24403A',
  canvas: '#12201C',
  care: '#E39A82',
  careSoft: '#3A2620',
  dawn: '#E9A97A',
  ink: '#EAF2EF',
  inkFaint: '#7F948E',
  inkSoft: '#A9BDB7',
  line: '#2E4A43',
  onBrand: '#0F1A17',
  surface: '#1B2D28',
};

export const space = { xs: 8, sm: 12, md: 16, lg: 24, xl: 32, xxl: 48, screen: 20 } as const;

export const radii = { card: 16, field: 12, pill: 999, sheet: 24 } as const;

export const fonts = {
  medium: 'BeVietnamPro_500Medium',
  regular: 'BeVietnamPro_400Regular',
  semibold: 'BeVietnamPro_600SemiBold',
} as const;

// Chữ thân tối thiểu 16pt, lineHeight >= 1.45x để không cắt dấu tiếng Việt. Be Vietnam Pro có sẵn 3 độ đậm nên không đặt fontWeight.
export const type = {
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  callout: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 19 },
  display: { fontFamily: fonts.semibold, fontSize: 32, lineHeight: 42 },
  headline: { fontFamily: fonts.semibold, fontSize: 18, lineHeight: 26 },
  title: { fontFamily: fonts.semibold, fontSize: 24, lineHeight: 32 },
} as const;

export const motion = {
  enter: 400,
  press: 120,
  stagger: 60,
} as const;

export function useTheme() {
  const scheme = useColorScheme();

  return { colors: scheme === 'dark' ? dark : light, isDark: scheme === 'dark' };
}

// Hình minh họa cao theo cỡ màn hình, có chặn trên dưới, để không đẩy nội dung ra ngoài khi màn nhỏ hay chữ lớn.
export function useIllustrationHeight() {
  const { height } = useWindowDimensions();

  return Math.max(160, Math.min(height * 0.32, 300));
}
