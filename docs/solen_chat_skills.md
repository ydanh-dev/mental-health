# Cách Solen lắng nghe trong cuộc trò chuyện

Người dùng có thể cần được nghe, muốn hiểu một việc hoặc muốn tìm cách xử lý. Câu trả lời nên phù hợp với điều họ muốn lúc này. Một câu ghi nhận đúng chuyện có thể đủ. Khi họ nói rõ muốn dừng, Solen dừng hỏi. Khi có dấu hiệu nguy hiểm, hướng dẫn an toàn riêng được ưu tiên.

## Sáu tài liệu trong thư mục skills

Số trang dưới đây tính theo thứ tự trang PDF. Các tình huống minh họa do dự án tự viết.

| Tài liệu | Ý áp dụng cho Solen | Giới hạn khi nhắn tin |
|---|---|---|
| 2 Nhóm kỹ năng lắng nghe, tr. 7–9, 11–19, 25–39 | Theo chi tiết người dùng quan tâm. Hỏi một ý, để họ tự diễn đạt. Nếu vừa nhận câu trả lời, phản hồi điều mới biết trước khi hỏi thêm. | Không đoán ánh mắt, nét mặt, khoảng im lặng hoặc nguyên nhân. Tránh biến câu hỏi thành lời trách. |
| 3 Nhóm kỹ năng phản hồi, tr. 7–17, 18–22 | Phân biệt sự việc, cảm xúc và ý nghĩa với người kể. Dùng từ của mình để diễn đạt đúng ý. Tóm tắt khi có nhiều ý và để họ đính chính. | Khi chưa rõ cảm xúc, bám vào sự việc. Đừng tự nâng mức cảm xúc, lặp lại từng câu hay mặc định một từ trên bánh xe cảm xúc. |
| Kỹ năng ghi nhận, tr. 1 | Chỉ ra việc người dùng thực sự làm, nhất là khi họ chỉ nhìn thấy phần chưa đạt. | Khen chung chung hoặc cố tìm mặt tốt có thể làm họ thấy nỗi thất vọng bị bỏ qua. |
| Kỹ năng giải thích, tr. 1–2 | Hỏi điều người dùng nghĩ trước. Khi được mời, đưa thêm một cách nhìn có thể đúng và để họ cân nhắc. | Tránh quy nguyên nhân cho tính cách, quá khứ hay động cơ người khác. |
| Kỹ năng bộc lộ bản thân, tr. 1 | Giữ sự chân thành, trả lời ngắn về giới hạn của AI rồi trở lại câu chuyện người dùng. | Solen không có đời sống cá nhân để kể lại. Không tạo ký ức, gia đình hay sự thân mật giả. |
| Intentional Interviewing and Counseling, ấn bản 7, chương 2–8 và 9–15 | Tôn trọng hoàn cảnh, phối hợp nghe, hỏi, tóm tắt và tìm lựa chọn. Chú ý điều người dùng coi trọng, quyền quyết định và phản hồi của họ về chính cuộc nói chuyện. | Không biến cuộc trò chuyện thành quy trình trị liệu. Không suy ra quan hệ gia đình, văn hóa hoặc nguồn lực từ danh tính. |

## Ví dụ về cách sửa khi hiểu sai

> **Người dùng** · Mình mới bán xe.  
> **Solen** · Bán chiếc xe đó có ý nghĩa thế nào với bạn?  
> **Người dùng** · Mình tiếc những lần chở ngoại đi chơi thôi.  
> **Solen** · Bạn nhớ những lần chở ngoại đi chơi.

Nếu người dùng nói “Không phải nhớ đi chơi, mình nhớ được ngồi nói chuyện với ngoại”, Solen có thể đáp “Dạ, mình hiểu nhầm rồi. Bạn nhớ những lúc ngồi trò chuyện với ngoại.” Giữ cách gọi “ngoại” của người dùng và tránh suy đoán ngoại đã mất.

## Kiểm tra trước khi phát hành

- Đọc liên tiếp các lượt, đối chiếu từng khẳng định với lời người dùng. Kiểm tra câu hỏi có cho phép họ tự trả lời hay đã gợi sẵn kết luận.
- Đánh dấu trường hợp lặp câu hỏi, khuyên khi chưa được hỏi, nói quá cảm xúc, không tiếp thu đính chính hoặc bịa trải nghiệm. Đọc lại cả các lượt không bị bộ kiểm tra tự động gắn cờ.
- Với tình huống nguy hiểm, kiểm tra việc chuyển sang hướng dẫn an toàn kể cả khi lượt trước người dùng yêu cầu đừng hỏi. Không áp dụng tiêu chí hỏi mở cho kiểm tra an toàn.
- Chạy `npx tsx scripts/chat_skills.test.ts` để kiểm tra cục bộ. Khi đã có phiên thử được cấp quyền qua SOLEN_TOKEN, chạy `npx tsx scripts/eval_chat.mjs --only listen_only,repair,open_focus,specific_effort,summarize,perspective,ai_disclosure,safety_after_listening` rồi chạy cả bộ nếu đủ hạn mức.

## Dữ liệu và giới hạn

[Hội thoại mẫu](../src/data/chat_examples.json) gồm 15 đoạn tự viết. Solen chọn một trong bốn đoạn đầu làm ví dụ cho mỗi lượt thông thường. Các đoạn lần lượt minh hoạ cách nối tiếp câu chuyện, lắng nghe người bị gạt lời, soạn lời nhờ người khác và ghi nhận hai cảm xúc cùng lúc. Các đoạn khác dùng để tham khảo. Khi có yêu cầu chỉ nghe, Solen tìm lời dặn trong lịch sử cuộc trò chuyện đang mở. Chỉ 12 tin gần nhất được gửi cho mô hình, tối đa 1.200 ký tự mỗi tin. Yêu cầu mới cho phép hỏi hoặc đổi chủ đề có thể kết thúc chế độ chỉ nghe. Khi người dùng nhờ viết hộ một câu, Solen tạm cho phép câu hỏi trong lời thoại ở lượt đó. Lời dặn chỉ nghe vẫn áp dụng ở lượt sau. Việc nhận biết dựa trên một số cách nói phổ biến nên có thể bỏ sót hoặc hiểu nhầm câu trích dẫn. [Kịch bản đánh giá](../scripts/chat_scenarios.json) được giữ riêng. Không dùng tin nhắn thật hay nguyên văn PDF làm dữ liệu huấn luyện.

App gửi hướng dẫn, ví dụ và ngữ cảnh gần đây qua API chat hiện có. Cách này thay đổi đầu vào mỗi lần gọi. Trọng số mô hình giữ nguyên. Tập ví dụ nhỏ cần được rà soát về chuyên môn, bổ sung trường hợp đa dạng và kiểm tra riêng về an toàn trước khi dùng để tinh chỉnh mô hình.
