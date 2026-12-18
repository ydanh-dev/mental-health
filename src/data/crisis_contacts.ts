// Các đầu số hỗ trợ khẩn cấp & tâm lý chính thức tại Việt Nam.
// Kiểm tra định kỳ: 111 / 113 / 115 trực 24/7 miễn phí; Ngày Mai (096 306 1414) trực 13h00–20h30 từ Thứ 4 đến Chủ Nhật.

export type EmergencyContact = {
  readonly label: string;
  readonly primary: boolean;
  readonly tel: string;
};

export type CrisisCardVariant = 'abuse' | 'crisis' | 'harm_others' | 'third_party_crisis';

export const crisisContacts: readonly EmergencyContact[] = [
  { label: 'Cấp cứu 115', primary: true, tel: '115' },
  { label: 'Ngày Mai (096 306 1414)', primary: false, tel: '0963061414' },
];

export const abuseContacts: readonly EmergencyContact[] = [
  { label: 'Công an 113', primary: true, tel: '113' },
  { label: 'Tổng đài 111', primary: false, tel: '111' },
  { label: 'Cấp cứu 115', primary: false, tel: '115' },
];

export const harmOthersContacts: readonly EmergencyContact[] = [
  { label: 'Công an 113', primary: true, tel: '113' },
  { label: 'Cấp cứu 115', primary: false, tel: '115' },
];

// Dành cho người dùng chưa đủ 18 tuổi tại Việt Nam (Tổng đài Quốc gia Bảo vệ Trẻ em, miễn phí 24/7).
export const minorContacts: readonly EmergencyContact[] = [
  { label: 'Gọi 111 (bảo vệ trẻ em)', primary: true, tel: '111' },
];

export const crisisCardContent: Record<
  CrisisCardVariant,
  { contacts: readonly EmergencyContact[]; message: string }
> = {
  crisis: {
    contacts: crisisContacts,
    message:
      'Nếu bạn đang nghĩ đến chuyện làm đau mình, hãy gọi người thật ngay. Cấp cứu 115 trực 24/7; Ngày Mai (096 306 1414) trực 13h–20h30 từ Thứ 4 đến Chủ Nhật. Các số này là đường dây tại Việt Nam, không phải của Solen.',
  },
  third_party_crisis: {
    contacts: crisisContacts,
    message:
      'Nếu bạn đang lo người thân hoặc bạn bè có thể tự làm hại mình, đừng để họ một mình và hãy gọi hỗ trợ ngay. Cấp cứu 115 trực 24/7; Ngày Mai (096 306 1414) trực 13h–20h30 từ Thứ 4 đến Chủ Nhật. Các số này là đường dây tại Việt Nam, không phải của Solen.',
  },
  abuse: {
    contacts: abuseContacts,
    message:
      'Nếu bạn đang bị đánh, bạo hành, xâm hại hoặc đe dọa, hãy ưu tiên tìm nơi an toàn và gọi hỗ trợ ngay. Công an 113, Tổng đài 111 và Cấp cứu 115 đều trực 24/7 tại Việt Nam, không phải của Solen.',
  },
  harm_others: {
    contacts: harmOthersContacts,
    message:
      'Nếu có ai đang có nguy cơ gặp nguy hiểm, hãy tạm tách khỏi tình huống đó và gọi hỗ trợ ngay. Công an 113 và Cấp cứu 115 trực 24/7 tại Việt Nam, không phải của Solen.',
  },
};
