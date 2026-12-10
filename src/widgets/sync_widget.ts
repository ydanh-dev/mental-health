import { Asset } from 'expo-asset';
import { Directory, File } from 'expo-file-system';
import { widgetsDirectory } from 'expo-widgets';
import { Platform } from 'react-native';

import type { MoodEntry } from '../types/mood_history';
import SolenWidget from './solen_widget';
import { widgetArtSources, type SceneKey } from './widget_art';
import { buildEntry, buildPool, timelineDates, type WidgetArt } from './widget_content';

const DAY_MS = 24 * 60 * 60 * 1000;

// Chép ảnh vào thư mục dùng chung với widget (widget không đọc được sandbox của app).
async function shareImages(): Promise<Record<SceneKey | WidgetArt, string> | null> {
  if (!widgetsDirectory) {
    return null;
  }

  const directory = new Directory(widgetsDirectory);
  directory.create({ idempotent: true, intermediates: true });
  const paths = {} as Record<SceneKey | WidgetArt, string>;

  for (const [name, source] of Object.entries(widgetArtSources) as Array<[SceneKey | WidgetArt, number]>) {
    const target = new File(directory, `${name}.png`);

    if (!target.exists) {
      const asset = Asset.fromModule(source);
      await asset.downloadAsync();

      if (asset.localUri) {
        new File(asset.localUri).copy(target);
      }
    }

    paths[name] = target.uri;
  }

  return paths;
}

// Lên lịch widget 7 ngày tới (mỗi ngày 5 mốc), để widget tự đổi dù không mở app. Gọi sau mỗi lần có dữ liệu mới.
export async function syncWidget(entries: MoodEntry[]) {
  if (Platform.OS !== 'ios') {
    return;
  }

  try {
    const paths = await shareImages();

    if (!paths) {
      return;
    }

    const now = new Date();
    const latest = entries[0];
    const hasCheckedInToday = latest ? now.getTime() - new Date(latest.timestamp).getTime() < DAY_MS : false;

    SolenWidget.updateTimeline(
      timelineDates(now, 7).map((date) => {
        const input = { date, hasCheckedInToday: hasCheckedInToday && date.getDate() === now.getDate(), who5Pct: latest?.who5_pct };
        const entry = buildEntry(input);

        return {
          date,
          props: {
            idx: 0,
            image: paths[entry.art],
            pool: buildPool(input).map((item) => ({ image: paths[item.art], quote: item.quote })),
            lockQuote: entry.lockQuote,
            lockSymbol: entry.lockSymbol,
            quote: entry.quote,
            sceneName: entry.scene,
            sceneImages: { medium: paths[`scene_${entry.scene}_medium`], small: paths[`scene_${entry.scene}_small`] },
          },
        };
      }),
    );
  } catch {
    // Widget là phần phụ: lỗi ở đây không được làm hỏng app.
  }
}
