export const todayContent = {
  breathe: 'Thở cùng mình một phút',
  checkin: 'Kể mình nghe hôm nay',
  checkinAgain: 'Kể mình nghe lại',
  empty: 'Mình chưa có gì để nhìn lại. Chỉ cần một phút kể mình nghe là đủ để bắt đầu.',
  greeting: (hour: number, name?: string) => {
    const who = name ? `, ${name}` : '';

    if (hour >= 23 || hour < 4) {
      return `Khuya rồi${who}`;
    }

    if (hour < 11) {
      return `Chào buổi sáng${who}`;
    }

    if (hour < 14) {
      return `Chào buổi trưa${who}`;
    }

    return hour < 18 ? `Chào buổi chiều${who}` : `Chào buổi tối${who}`;
  },
  settings: 'Mở cài đặt',
  sun: (who5Pct: number) =>
    who5Pct >= 72
      ? 'Hôm nay trong bạn có chút ánh sáng.'
      : who5Pct >= 50
        ? 'Hôm nay có chỗ nhẹ, có chỗ còn nặng.'
        : 'Hôm nay có vẻ nặng. Mình ở đây cùng bạn.',
} as const;

export const reviewContent = {
  empty: 'Chưa có lần nhìn lại nào. Sau lần kể đầu tiên, các ngày của bạn sẽ hiện ở đây.',
  legend: 'Xanh dịu là ngày còn nặng, màu ấm là ngày nhẹ hơn.',
  monthCount: (count: number) => (count > 0 ? `Mình gặp bạn ${count} ngày` : 'Tháng này mình chưa gặp nhau'),
  monthEmpty: 'Tháng này chưa có ngày nào được ghi lại.',
  moodLabel: (who5Pct: number) =>
    who5Pct >= 72
      ? 'Trong bạn có chút ánh sáng'
      : who5Pct >= 50
        ? 'Có chỗ nhẹ, có chỗ còn nặng'
        : 'Ngày đó hơi nặng một chút',
  nextMonth: 'Tháng sau',
  prevMonth: 'Tháng trước',
  recent: 'Gần đây',
  title: 'Nhìn lại',
} as const;

export const timePeriodLabels = {
  afternoon: 'Buổi chiều',
  early_morning: 'Sáng sớm',
  evening: 'Buổi tối',
  late_night: 'Đêm khuya',
  midday: 'Buổi trưa',
  morning: 'Buổi sáng',
  night: 'Ban đêm',
} as const;

export const breathingContent = {
  cycleUnit: 'nhịp',
  done: 'Xong rồi',
  exhale: 'Thở ra',
  hint: 'Chạm vào vòng sáng để tạm dừng.\nKhông cần làm đúng.',
  hintPaused: 'Đã tạm dừng.\nChạm vào vòng sáng để thở tiếp.',
  inhale: 'Hít vào',
  paused: 'Tạm dừng',
  presets: [
    { exhaleMs: 6000, inhaleMs: 4000, key: 'calm', label: '4 – 6 · Dịu nhẹ' },
    { exhaleMs: 4000, inhaleMs: 4000, key: 'steady', label: '4 – 4 · Cân bằng' },
  ],
  title: 'Thở cùng mình',
} as const;

export const settingsContent = {
  about: 'Solen là AI, không phải người thật hay chuyên gia. Không có ai đọc tin nhắn của bạn lúc bạn nhắn.',
  close: 'Đóng',
  companion: 'Bạn đồng hành',
  clearHistory: 'Xoá lịch sử cảm xúc',
  clearHistoryMessage: 'Toàn bộ lịch sử sẽ bị xoá khỏi thiết bị này và tài khoản của bạn. Không thể khôi phục.',
  deleteAccount: 'Xoá tài khoản và dữ liệu',
  deleteMessage: 'Toàn bộ tài khoản, lịch sử cảm xúc và các đoạn chat sẽ bị xoá vĩnh viễn, không khôi phục được.',
  keep: 'Giữ lại',
  appearance: 'Giao diện',
  appearanceDark: 'Tối',
  appearanceLight: 'Sáng',
  appearanceSystem: 'Thiết bị',
  nameLabel: 'Cách gọi bạn',
  namePlaceholder: 'Tên gọi của bạn',
  nameSave: 'Lưu',
  nameSaved: 'Đã lưu',
  signOut: 'Đăng xuất',
  title: 'Cài đặt',
} as const;
