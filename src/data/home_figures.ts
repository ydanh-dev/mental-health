// Nhân vật thỉnh thoảng xuất hiện ở Home thay cho quả cầu mặt trời. Metro cần require tĩnh.
// size: bội số so với cỡ gốc 150, vì mỗi ảnh chiếm phần khung khác nhau.
const sizes: Record<string, number> = {
  cloud_calm: 1.55,
  cloud_rain: 1.5,
  grass_sprout: 1.25,
  moon_sleepy: 1.45,
  moon_zzz: 1.45,
  sun_happy: 1.3,
  sun_tender: 1.3,
};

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
export type Figure = { size: number; source: number };

export function pickFigure(level: number, isNight: boolean, roll = Math.random()): Figure | null {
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

  return { size: sizes[pool[index]], source: figures[pool[index]] };
}
