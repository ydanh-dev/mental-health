import { quoteFor } from '../data/daily_quotes';

// Chọn nhân vật cho widget theo giờ và mức tâm trạng gần nhất. Hàm thuần, không phụ thuộc React Native.
export type WidgetArt =
  | 'cloud_calm' | 'cloud_rain' | 'moon_awake' | 'moon_sleepy' | 'moon_tender' | 'moon_zzz'
  | 'sun_breathe' | 'sun_calm' | 'sun_happy' | 'sun_hug' | 'sun_joy' | 'sun_proud' | 'sun_sunrise'
  | 'sun_tender' | 'sun_tired' | 'sun_wave';

type PickInput = { date: Date; hasCheckedInToday: boolean; who5Pct?: number };

function daySeed(date: Date) {
  return date.getFullYear() * 400 + date.getMonth() * 31 + date.getDate();
}

export function pickArt({ date, hasCheckedInToday, who5Pct }: PickInput): WidgetArt {
  const hour = date.getHours();
  const seed = daySeed(date);
  const heavy = who5Pct !== undefined && who5Pct < 50;

  if (hour >= 22 || hour < 4) {
    return heavy ? 'moon_tender' : seed % 2 ? 'moon_zzz' : 'moon_awake';
  }

  if (hour >= 18) {
    return heavy ? 'moon_tender' : 'moon_sleepy';
  }

  if (hour < 8) {
    return 'sun_sunrise';
  }

  if (!hasCheckedInToday && hour < 12 && !heavy) {
    return 'sun_wave';
  }

  if (who5Pct === undefined) {
    return 'sun_calm';
  }

  if (who5Pct >= 85) {
    return 'sun_joy';
  }

  if (who5Pct >= 72) {
    return seed % 3 === 0 ? 'sun_proud' : 'sun_happy';
  }

  if (who5Pct >= 50) {
    return hour >= 14 && hour < 17 ? 'sun_tired' : seed % 2 ? 'cloud_calm' : 'sun_calm';
  }

  return (['sun_tender', 'sun_hug', 'cloud_rain'] as const)[seed % 3];
}

// Màn khoá ai cũng thấy: chỉ dùng nhân vật và câu trung tính, không lộ mức tâm trạng.
export function pickNeutralArt(date: Date): WidgetArt {
  const hour = date.getHours();

  return hour >= 18 || hour < 5 ? 'moon_sleepy' : 'sun_calm';
}

export type WidgetScene = 'dawn' | 'day' | 'dusk' | 'night';

// Khung cảnh nền theo giờ: sáng sớm, ban ngày, hoàng hôn, đêm.
export function pickScene(date: Date): WidgetScene {
  const hour = date.getHours();

  if (hour >= 5 && hour < 9) {
    return 'dawn';
  }

  if (hour >= 9 && hour < 17) {
    return 'day';
  }

  return hour >= 17 && hour < 21 ? 'dusk' : 'night';
}

export type WidgetEntry = { art: WidgetArt; lockArt: WidgetArt; lockQuote: string; lockSymbol: string; quote: string; scene: WidgetScene };

export function buildEntry(input: PickInput, step = 0): WidgetEntry {
  return {
    art: pickArt(input),
    lockArt: pickNeutralArt(input.date),
    lockQuote: quoteFor(60, input.date, step),
    lockSymbol: pickNeutralArt(input.date).startsWith('moon') ? 'moon.stars.fill' : 'sun.max.fill',
    quote: quoteFor(input.who5Pct, input.date, step),
    scene: pickScene(input.date),
  };
}

// Mốc đổi nhân vật trong ngày: 6h, 9h, 12h, 18h, 22h. Trả các mốc tương lai trong `days` ngày tới, kèm mốc "bây giờ".
export function timelineDates(now: Date, days = 7) {
  const hours = [6, 9, 12, 18, 22];
  const out = [now];

  for (let d = 0; d < days; d += 1) {
    for (const h of hours) {
      const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, h, 0, 0);

      if (date.getTime() > now.getTime()) {
        out.push(date);
      }
    }
  }

  return out;
}

// Các biểu cảm và câu xoay vòng khi người dùng chạm vào nhân vật trên widget.
export function buildPool(input: PickInput, size = 5): Array<{ art: WidgetArt; quote: string }> {
  const { who5Pct } = input;
  const arts: WidgetArt[] =
    who5Pct === undefined || who5Pct >= 50
      ? who5Pct !== undefined && who5Pct >= 72
        ? ['sun_happy', 'sun_joy', 'sun_proud', 'sun_wave', 'sun_calm']
        : ['sun_calm', 'cloud_calm', 'sun_happy', 'sun_wave', 'sun_tired']
      : ['sun_tender', 'sun_hug', 'cloud_rain', 'sun_calm', 'sun_breathe'];

  return arts.slice(0, size).map((art, i) => ({ art, quote: quoteFor(who5Pct, input.date, i + 1) }));
}
