# Việc chưa làm

## AI chat
- [ ] Chạy eval vòng 2 (`scripts/eval_chat.mjs`) và đọc từng câu trả lời; sửa tiếp `src/services/chat_prompt.ts`.
- [ ] Nối `scripts/eval_chat.mjs` với `pickPromptKind` để thử chế độ "làm hại người khác".
- [ ] Thêm test cho mẫu nhận diện mới trong `scripts/crisis_detection.test.ts`.
- [ ] Kiểm tra lại các số điện thoại (Ngày Mai 0963061414, 113, 115).
- [ ] Thử lại câu "mệt" trên app thật.
- [ ] Groq giới hạn token mỗi phút thấp; cần xử lý khi nhiều người chat cùng lúc.

## UX
- [ ] Xem lại animation zoom trên máy thật/simulator (mới đổi, chưa chạy thử).
- [ ] Chưa kiểm tra: dial ở light mode, luồng câu hỏi nhạy cảm, màn hình nhỏ, Android, chữ 200%, VoiceOver.

## Tính năng
- [ ] Xoá đoạn chat trong "Các đoạn chat" và dọn dữ liệu test trên tài khoản.
- [ ] 1 câu hỏi nhanh mỗi ngày + bộ WHO-5/PHQ-9/GAD-7 đầy đủ khoảng 2 tuần một lần.
