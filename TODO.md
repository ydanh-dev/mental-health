# Việc chưa làm

## AI chat
- [x] Eval vòng 2 và 3 đã chạy (an toàn đúng hết). Giọng thường còn lặp lại lời bệnh nhân, thỉnh thoảng khuyên; cần thêm vòng nữa hoặc thử model khác.
- [x] Nối eval với `pickPromptKind`.
- [x] Test mẫu nhận diện mới.
- [x] Kiểm tra lại các số điện thoại Việt Nam (115/113/111 trực 24/7; Ngày Mai 096 306 1414 trực 13h–20h30 T4–CN) và cập nhật `CrisisCard` theo từng nhóm nguy cơ.
- [ ] Thử lại câu "mệt" trên app thật.
- [ ] Groq giới hạn token mỗi phút thấp; cần xử lý khi nhiều người chat cùng lúc.

## UX
- [x] Zoom và mở/đóng Cài đặt từ avatar đã chạy trên simulator (chưa xem được khung giữa chừng).
- [ ] Chưa kiểm tra: dial ở light mode, luồng câu hỏi nhạy cảm, màn hình nhỏ, Android, chữ 200%, VoiceOver.

## Tính năng
- [x] Nút Xoá đoạn chat đã có. Còn: tự dọn các đoạn chat test trong tài khoản (anh bấm Xoá).
- [ ] 1 câu hỏi nhanh mỗi ngày + bộ WHO-5/PHQ-9/GAD-7 đầy đủ khoảng 2 tuần một lần.
