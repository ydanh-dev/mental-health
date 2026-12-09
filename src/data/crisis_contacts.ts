// Cần kiểm tra định kỳ: số còn hoạt động và giờ nhận cuộc gọi.
export const crisisContacts = [
  { label: 'Gọi Ngày Mai', primary: true, tel: '0963061414' },
  { label: 'Cấp cứu 115', primary: false, tel: '115' },
] as const;

// Dành cho người dùng chưa đủ 18 tuổi (cần kiểm tra số còn hoạt động).
export const minorContacts = [{ label: 'Gọi 111 (bảo vệ trẻ em)', primary: true, tel: '111' }] as const;
