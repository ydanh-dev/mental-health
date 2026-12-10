import type { WidgetArt, WidgetScene } from './widget_content';

// Metro cần require tĩnh, nên liệt kê hết từng ảnh.
export type SceneKey = `scene_${WidgetScene}_${'medium' | 'small'}`;

export const widgetArtSources: Record<SceneKey | WidgetArt, number> = {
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
  scene_dawn_medium: require('../../assets/widget/png/scene_dawn_medium.png'),
  scene_dawn_small: require('../../assets/widget/png/scene_dawn_small.png'),
  scene_day_medium: require('../../assets/widget/png/scene_day_medium.png'),
  scene_day_small: require('../../assets/widget/png/scene_day_small.png'),
  scene_dusk_medium: require('../../assets/widget/png/scene_dusk_medium.png'),
  scene_dusk_small: require('../../assets/widget/png/scene_dusk_small.png'),
  scene_night_medium: require('../../assets/widget/png/scene_night_medium.png'),
  scene_night_small: require('../../assets/widget/png/scene_night_small.png'),
};
