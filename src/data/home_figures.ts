// Nhân vật dùng ở Home, Hồ sơ, Nhìn lại, Chat. Metro cần require tĩnh.
const figures = {
  cloud_calm: require('../../assets/widget/png/cloud_calm.png'),
  cloud_rain: require('../../assets/widget/png/cloud_rain.png'),
  grass_sprout: require('../../assets/widget/png/grass_sprout.png'),
  moon_awake: require('../../assets/widget/png/moon_awake.png'),
  moon_sleepy: require('../../assets/widget/png/moon_sleepy.png'),
  moon_zzz: require('../../assets/widget/png/moon_zzz.png'),
  sun_calm: require('../../assets/widget/png/sun_calm.png'),
  sun_happy: require('../../assets/widget/png/sun_happy.png'),
  sun_tender: require('../../assets/widget/png/sun_tender.png'),
} as const;

export type FigureName = keyof typeof figures;

// size: bội số so với cỡ gốc 150, vì mỗi ảnh chiếm phần khung khác nhau.
const sizes: Record<FigureName, number> = {
  cloud_calm: 1.4,
  cloud_rain: 1.38,
  grass_sprout: 1.25,
  moon_awake: 1.45,
  moon_sleepy: 1.45,
  moon_zzz: 1.45,
  sun_calm: 1.3,
  sun_happy: 1.3,
  sun_tender: 1.3,
};

export const sunLoaderSource: number = figures.sun_calm;

export function figureSource(name: FigureName): number {
  return figures[name];
}

// Hình nhỏ cho một mức tâm trạng (WHO-5, 0 đến 100): dùng ở lịch và danh sách "Gần đây".
export function moodFigure(pct: number): number {
  return pct >= 72 ? figures.sun_happy : pct >= 50 ? figures.sun_calm : figures.sun_tender;
}

export type Figure = { size: number; source: number };

// Bạn đồng hành người dùng chọn ở Hồ sơ. 'random' là để Solen tự đổi; 'sun' là quả cầu mặt trời quen thuộc.
export type Companion = 'cloud' | 'moon' | 'random' | 'sprout' | 'sun' | 'sunface';

export const companionOptions: Array<{ key: Companion; label: string; source: number | null }> = [
  { key: 'random', label: 'Ngẫu nhiên', source: null },
  { key: 'sun', label: 'Mặt trời', source: null },
  { key: 'sunface', label: 'Bé nắng', source: figures.sun_happy },
  { key: 'cloud', label: 'Mây', source: figures.cloud_calm },
  { key: 'sprout', label: 'Bé cỏ', source: figures.grass_sprout },
  { key: 'moon', label: 'Trăng', source: figures.moon_sleepy },
];

const fixed: Record<Exclude<Companion, 'random' | 'sun'>, FigureName> = {
  cloud: 'cloud_calm',
  moon: 'moon_sleepy',
  sprout: 'grass_sprout',
  sunface: 'sun_happy',
};

const asFigure = (name: FigureName): Figure => ({ size: sizes[name], source: figures[name] });

// Ngẫu nhiên: khoảng 40% lần là quả cầu mặt trời (trả về null), còn lại là một nhân vật hợp mức tâm trạng. Người dùng chọn cố định thì luôn hiện đúng bạn đó.
export function pickFigure(level: number, isNight: boolean, companion: Companion = 'random', roll = Math.random()): Figure | null {
  if (companion === 'sun') {
    return null;
  }

  if (companion !== 'random') {
    return asFigure(fixed[companion]);
  }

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

  return asFigure(pool[index]);
}
