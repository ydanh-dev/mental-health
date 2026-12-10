import type { WidgetArt } from './widget_content';

// Metro cần require tĩnh, nên liệt kê hết từng ảnh.
export const widgetArtSources: Record<WidgetArt, number> = {
  cloud_calm: require('../../assets/widget/png/cloud_calm.png'),
  cloud_rain: require('../../assets/widget/png/cloud_rain.png'),
  moon_awake: require('../../assets/widget/png/moon_awake.png'),
  moon_sleepy: require('../../assets/widget/png/moon_sleepy.png'),
  moon_tender: require('../../assets/widget/png/moon_tender.png'),
  moon_zzz: require('../../assets/widget/png/moon_zzz.png'),
  sun_breathe: require('../../assets/widget/png/sun_breathe.png'),
  sun_calm: require('../../assets/widget/png/sun_calm.png'),
  sun_happy: require('../../assets/widget/png/sun_happy.png'),
  sun_hug: require('../../assets/widget/png/sun_hug.png'),
  sun_joy: require('../../assets/widget/png/sun_joy.png'),
  sun_proud: require('../../assets/widget/png/sun_proud.png'),
  sun_sunrise: require('../../assets/widget/png/sun_sunrise.png'),
  sun_tender: require('../../assets/widget/png/sun_tender.png'),
  sun_tired: require('../../assets/widget/png/sun_tired.png'),
  sun_wave: require('../../assets/widget/png/sun_wave.png'),
};
