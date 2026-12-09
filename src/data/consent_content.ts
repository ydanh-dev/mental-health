// Nội dung "Nói thật" theo DESIGN.md mục 9.1. Đổi nội dung thì tăng CONSENT_VERSION để hỏi lại người dùng.
export const CONSENT_VERSION = 'v3';

export const consentContent = {
  accept: 'Mình hiểu và đồng ý',
  points: [
    'Solen do một người làm một mình, miễn phí, không phải công ty hay cơ sở y tế, và không thay được bác sĩ hay chuyên gia tâm lý.',
    'Không có ai đọc tin nhắn của bạn lúc bạn nhắn, và mình không thể gọi giúp hay đến với bạn. Nếu bạn đang nguy hiểm, hãy gọi 115.',
    'Phần trò chuyện do AI trả lời và có thể nói chưa đúng. Nội dung bạn viết được gửi tới nhà cung cấp AI để tạo câu trả lời, và được lưu trong tài khoản của bạn. Bạn có thể xoá tất cả bất cứ lúc nào.',
  ],
  saving: 'Đang lưu…',
  title: 'Trước khi bắt đầu, mình nói thật với bạn',
} as const;
