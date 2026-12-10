// Nhân vật thỉnh thoảng xuất hiện ở Home thay cho quả cầu mặt trời. Metro cần require tĩnh.
const figures = {
  cloud_calm: require('../../assets/widget/png/cloud_calm.png'),
  cloud_rain: require('../../assets/widget/png/cloud_rain.png'),
  grass_sprout: require('../../assets/widget/png/grass_sprout.png'),
  moon_sleepy: require('../../assets/widget/png/moon_sleepy.png'),
  moon_zzz: require('../../assets/widget/png/moon_zzz.png'),
  sun_happy: require('../../assets/widget/png/sun_happy.png'),
  sun_tender: require('../../assets/widget/png/sun_tender.png'),
} as const;

export type FigureName = keyof typeof figures;

export const sunLoaderSource: number = require('../../assets/widget/png/sun_calm.png');

// Khoảng 40% lần là quả cầu mặt trời quen thuộc (trả về null), còn lại là một nhân vật ngẫu nhiên hợp với mức tâm trạng.
export function pickFigure(level: number, isNight: boolean, roll = Math.random()): number | null {
  if (roll < 0.4) {
    return null;
  }

  const pool: FigureName[] = isNight
    ? ['moon_sleepy', 'moon_zzz']
    : level < 0.5
      ? ['cloud_rain', 'sun_tender', 'grass_sprout', 'cloud_calm']
      : level < 0.72
        ? ['cloud_calm', 'grass_sprout', 'sun_happy']
        : ['grass_sprout', 'sun_happy', 'cloud_calm'];
  const index = Math.min(pool.length - 1, Math.floor(((roll - 0.4) / 0.6) * pool.length));

  return figures[pool[index]];
}
