# DESIGN.md — Solen: rule thiết kế UI, UX và animation

> File này là luật. Mọi màn hình, component, animation trong app phải theo nó.
> Trước khi làm bất cứ việc gì về giao diện, đọc mục 0 và mục 1. Muốn đổi rule thì sửa file này trước, rồi mới sửa code.

## 0. Solen là app gì (nhớ cái này trước mọi thứ)

- **Solen** là một người bạn đồng hành cảm xúc cho người Việt: check-in cảm xúc nhẹ nhàng, nhìn lại bản thân, trò chuyện với AI, theo dõi mood theo thời gian.
- Người dùng có thể đang mệt, buồn, lo âu, mở app lúc 2 giờ sáng. App **không** phải đồ chơi sức khỏe, không phải phòng khám, không phải mạng xã hội.
- Cảm giác cần đạt: **gần gũi, ấm, chậm, an toàn, như một người bạn tinh tế ngồi cạnh**, không phải bác sĩ, không phải app năng suất, không phải game.
- Giọng điệu: xưng "mình" và gọi "bạn". Ngắn, cụ thể, không phán xét, không gắn nhãn bệnh (theo `.codex/skills/mental-health-companion`).
- Thiết kế phục vụ **cảm giác được lắng nghe**, không phải phục vụ số liệu hay giữ chân người dùng.

## 1. Luật bất di bất dịch

1. **Đường tới sự giúp đỡ luôn ở trong tầm tay.** Nút hỗ trợ khẩn cấp (số trong `src/data/crisis_contacts.ts`) truy cập được từ mọi màn hình trong tối đa 2 chạm. Không bị che bởi animation, modal, hay paywall. Banner khủng hoảng không được tự biến mất.
2. **Không chẩn đoán, không gắn nhãn, không hù dọa.** Không hiển thị điểm PHQ-9/GAD-7 hay chữ "trầm cảm", "lo âu nặng" như một kết luận. Màu đỏ và cảnh báo chỉ dùng khi thật sự có nguy cơ.
3. **Không cảm giác tội lỗi.** Cấm streak đỏ, "bạn đã bỏ lỡ", đếm ngược, thông báo thúc giục, huy hiệu so sánh. Bỏ vài ngày quay lại thì app chào lại ấm áp.
4. **Không dark pattern.** Không đẩy người dùng, không giấu nút bỏ qua, không đòi cấp quyền sớm, không gây sợ bỏ lỡ. Mọi bước đều có "Để sau" hoặc "Bỏ qua".
5. **Người dùng làm chủ dữ liệu.** Xóa lịch sử, xóa tài khoản, biết dữ liệu đi đâu: luôn thấy được, dễ tìm, nói bằng ngôn ngữ thường.
6. **Cho người dùng biết đây là AI.** Chat luôn có dấu hiệu rõ ràng đây là AI, không giả làm người thật.
7. **Nói thật về giới hạn của app.** Solen là dự án cá nhân, không có người trực, không ai đọc tin nhắn lúc người dùng nhắn, app không gọi giúp và không biết vị trí. Phải nói rõ **ở onboarding** (màn "Trước khi bắt đầu, mình nói thật với bạn", xem mục 9.1) và nhắc lại ngắn gọn trong màn điều khoản. Các đường dây hỗ trợ là **của bên khác, không phải của Solen**, luôn ghi rõ như vậy. Không viết kiểu "không chịu trách nhiệm" lạnh lùng; nói về những gì app làm được và không làm được. Không hứa điều app không làm được ("luôn bên bạn", "sẽ cứu bạn").
8. **Dùng được khi đang yếu.** Mệt, run tay, mắt mờ, một tay, ánh sáng yếu vẫn dùng được. Mọi quyết định thiết kế đều thử với tình trạng này.

## 2. Phạm vi làm lại

- **Giữ duy nhất logo** (`assets/icon_*.png`: mặt trời nhỏ trên cánh cung ba lớp, nền xanh lá đậm).
- **Bỏ hết** UI hiện tại: không giữ component, style, bố cục, hay animation cũ. Phong cách cũ (kem + cam đất, viền đen dày 1.5px, bóng cứng lệch, chữ weight 900) **bị cấm** vì lệch với logo và quá cứng, quá gắt.
- Giữ lại phần logic: auth, Supabase, screening, scoring, crisis detection, AI service, hook. Chỉ viết lại tầng giao diện, rồi nối lại vào logic cũ. **Đã làm xong:** mọi màn đã được làm lại, màn cũ và `theme.ts` cũ đã xoá.
- Mỗi màn hình mới phải qua checklist ở mục 13 trước khi coi là xong.

## 3. Nhận diện thị giác (rút ra từ logo)

Logo: mặt trời nhỏ mọc trên đường chân trời, ba cánh cung đồng tâm có vạch chia như thước đo, nền xanh sage đậm. Ý: **bình minh, nâng đỡ từng lớp, đo lường dịu dàng**.

Ngôn ngữ hình ảnh:
- Hình tròn (mặt trời) và vòng cung (đường chân trời) là họa tiết chủ đạo. Dùng làm hình minh họa, trạng thái rỗng, nền, animation.
- **Mềm, tròn, thoáng.** Góc bo lớn, bóng nhẹ, nhiều khoảng trắng.
- Ánh sáng đi từ **tối ở dưới lên sáng ở trên** (như bình minh). Dùng cho gradient, mood, tiến độ.

## 4. Màu sắc

Mọi màu nằm trong `src/styles/design_tokens.ts` dạng **token ngữ nghĩa**. Cấm viết mã hex trong component. Màu gốc lấy từ logo (đã đo trên `icon_512.png`).

### 4.1 Bảng màu gốc (từ logo)

| Token | Hex | Dùng cho |
| --- | --- | --- |
| `sage-700` | `#3D6B5E` | Màu thương hiệu, nút chính, chữ nhấn trên nền sáng |
| `sage-500` | `#5A9A8A` | Đường kẻ, icon, trạng thái đang chọn |
| `sage-400` | `#7BB5A5` | Mặt trời, nhấn nhẹ, tiến độ |
| `sage-200` | `#A8D0C5` | Viền mềm, chip, nền nhấn |
| `sage-100` | `#D4EBE5` | Nền thẻ nhấn, hover, vùng chọn |

### 4.2 Đề xuất bổ sung (cần anh duyệt, xem mục 15)

| Token | Hex | Dùng cho |
| --- | --- | --- |
| `dawn-400` | `#E9A97A` | Điểm nhấn ấm hiếm hoi (mặt trời mọc, khoảnh khắc hoàn thành). Dưới 5% diện tích màn hình |
| `canvas` | `#F6F4EE` | Nền app (trắng ấm, dịu mắt hơn trắng tinh) |
| `surface` | `#FFFFFF` | Thẻ, sheet |
| `ink` | `#1F2A27` | Chữ chính (xanh đen, không dùng đen thuần) |
| `ink-soft` | `#55635F` | Chữ phụ |
| `ink-faint` | `#7C8A86` | Chữ gợi ý, placeholder (chỉ dùng chữ lớn hoặc không quan trọng) |
| `care` | `#C9674B` | Cảnh báo hỗ trợ khẩn cấp: ấm, không đỏ chói |

### 4.3 Luật dùng màu

- **Một màu nhấn cho một màn hình.** Nền trung tính, `sage` làm trọng tâm.
- Tỷ lệ gợi ý: 70% nền trung tính, 25% sage, 5% dawn.
- **Độ tương phản đạt WCAG AA**: chữ thường 4.5:1, chữ lớn (từ 18pt hoặc đậm 14pt) 3:1, thành phần giao diện 3:1. Chữ trắng trên `sage-700` đạt khoảng 6:1. Mọi token mới phải đo bằng công cụ trước khi dùng.
- **Không dùng màu làm tín hiệu duy nhất.** Luôn kèm chữ, icon, hay hình dạng.
- Mood dùng thang màu **một tông** từ tối tới sáng (sage đậm → mint nhạt → dawn), không dùng đỏ/xanh kiểu "tốt/xấu". Không có mood "xấu".
- **Cấm:** gradient tím-xanh, neon, đỏ tươi, đen thuần, viền đen dày.
- **Dark mode bắt buộc có** (người dùng hay mở app ban đêm). Bỏ `userInterfaceStyle: "light"` trong `app.json`. Dark mode không phải đảo màu: nền `#12201C`, thẻ `#1B2D28`, sage sáng hơn, tương phản vẫn đạt AA.

## 5. Chữ

- **Font:** ưu tiên **Be Vietnam Pro** (thiết kế cho tiếng Việt, đủ dấu) qua `@expo-google-fonts/be-vietnam-pro`. Nếu chưa muốn thêm font thì dùng font hệ thống (SF Pro trên iOS, Roboto trên Android). Không trộn quá 1 họ font.
- **Dấu tiếng Việt:** `lineHeight` tối thiểu **1.45 × cỡ chữ** cho chữ thân, **1.3×** cho tiêu đề, tránh cắt dấu. Luôn thử với "Ắ Ặ Ẩ Ỡ Ợ Ự".
- **Thang chữ** (đơn vị pt, tăng theo Dynamic Type):

| Vai trò | Cỡ | Weight |
| --- | --- | --- |
| Display | 32 | 600 |
| Title | 24 | 600 |
| Headline | 18 | 600 |
| Body | 16 | 400 |
| Callout | 15 | 400 |
| Caption | 13 | 500 |

- Chữ thân tối thiểu **16pt**. Không dùng chữ dưới 12pt.
- Weight chỉ 400, 500, 600. **Cấm weight 800 và 900.**
- **Dynamic Type / font scale:** mọi chữ phải co giãn tới 200% mà bố cục không vỡ. Không đặt chiều cao cố định cho khối chứa chữ.
- Căn trái. Dòng tối đa 60 ký tự. Không viết hoa toàn bộ, không chữ chạy ngang.
- Tên số và ngày theo định dạng Việt (ví dụ `9 tháng 12`).

## 6. Hình khối, khoảng cách, độ nổi

- **Lưới 4pt.** Khoảng cách chỉ dùng: `4, 8, 12, 16, 24, 32, 48`. Lề màn hình 20.
- **Bo góc:** `12` (chip, input), `16` (thẻ), `24` (sheet, thẻ lớn), `999` (nút, tag). Một màn hình dùng tối đa 3 mức bo.
- **Độ nổi:** bóng mềm, mờ, màu theo `ink` ở độ trong suốt thấp (ví dụ `0 4 16 rgba(31,42,39,0.08)`). Tối đa 2 mức. **Cấm bóng cứng lệch và viền đen dày.**
- Viền chỉ để phân tách, dùng `sage-200` mỏng 1pt.
- **Khoảng trắng nhiều.** Mỗi màn hình có một việc chính. Nếu cảm thấy chật thì bỏ bớt thứ, đừng thu nhỏ.
- Hình minh họa: hình học đơn giản từ vòng tròn và cung (theo logo). **Không dùng ảnh stock, không dùng emoji làm icon giao diện.**
- **Icon:** một họ duy nhất (SF Symbols qua `expo-symbols` hoặc một bộ vector nét đều). Nét 1.75 đến 2pt, bo đầu. Không trộn bộ icon.

### 6.1 Hình minh họa (SVG)

- Không có designer riêng nên dùng **một phong cách hình học duy nhất**, vẽ bằng SVG: mặt trời tròn, đồi/cung chồng lớp, vòng đồng tâm, bong bóng chat, chấm sáng. Không vẽ người, không dùng ảnh stock.
- Chỉ dùng màu trong token (mục 4). Nền là thẻ bo 28 trên viewBox `360×280`.
- Một cảnh = một ý. Mỗi hình dùng mặt trời `dawn` làm điểm nhấn duy nhất.
- File nằm ở `assets/illustrations/`, tên `onboarding_*.svg`. Hiện có: `welcome` (bình minh), `honest` (cửa sổ nhìn ra bình minh, dùng cho màn "Nói thật"), `checkin` (thang mood đi lên), `chat` (hai bong bóng), `private` (ổ khóa, quyền riêng tư).
- **Bộ hình chính cho onboarding: unDraw** (`assets/illustrations/undraw/`), đã đổi màu theo token. Nhân vật người có hình khối, hợp với kiểu minh họa người dùng mong muốn. Nguồn, giấy phép và bảng đổi màu ở `assets/illustrations/undraw/README.md`. Các hình tự vẽ (`onboarding_*.svg`, `character_*.svg`) chỉ dùng làm nền hoặc họa tiết phụ, không làm hình chính nữa.
- **Quy tắc chọn hình unDraw:** ưu tiên nhân vật đang làm việc bình thường, tư thế thoải mái; tránh hình có mặt buồn/khóc hoặc có thông điệp "tốt/xấu" cho mood; hình về trò chuyện phải thể hiện đây là AI/ứng dụng, không phải hai người thật nói chuyện với nhau.
- **Nhân vật người (bản tự vẽ):** vẽ kiểu **không mặt, nhìn từ phía sau** (búi tóc, tai, áo sage), ngồi nhìn bình minh. Cách này tránh vẽ mặt dở và hợp cảm giác "yên tĩnh, không bị nhìn". File: `character_welcome.svg`, `character_companion.svg`. Biến thể màu da, kiểu tóc, màu áo được phép, miễn cùng bảng màu.
- **Không vẽ người thật đóng vai người nghe/trị liệu.** Solen là AI, nên "bạn đồng hành" luôn là **quả cầu sáng nhỏ** (xem `character_companion.svg`), không phải người thứ hai. Đây là hệ quả của luật số 7 và 6 ở mục 1.
- Nếu cần nhiều tư thế/biểu cảm hơn mà không có designer: dùng thư viện **Open Peeps** hoặc **Humaaans** (Pablo Stanley, giấy phép CC0, dùng thương mại không cần xin phép), tải về rồi chỉnh màu theo token. Kiểm tra lại giấy phép tại trang gốc trước khi dùng.
- Mỗi file dùng `id` riêng cho `clipPath`/`gradient` (tiền tố theo tên file) để nhiều hình trên cùng màn không xung đột.
- Khi cần hình mới: giữ cùng bảng màu, cùng bo góc, cùng độ chi tiết; render ra ảnh và nhìn bằng mắt trước khi dùng.
- Dùng trong app bằng `react-native-svg` (đã có trong `package.json`). Có thể animate nhẹ mặt trời nhích lên và vòng tròn nở (mục 10).

## 7. Bố cục và điều hướng

- **Dùng một tay:** việc chính nằm ở nửa dưới màn hình. Nút hành động chính cố định phía dưới, trong vùng ngón cái. Tiêu đề và thông tin ở trên.
- **Vùng chạm tối thiểu 44×44pt** (iOS) và 48×48dp (Android); khoảng cách giữa hai vùng chạm liền kề ít nhất 8pt.
- **Safe area** và bàn phím: nội dung không bị che; ô nhập tự cuộn lên; nút gửi luôn thấy.
- Cấu trúc điều hướng đề xuất (xem mục 15): thanh tab dưới với **3 mục: Hôm nay · Trò chuyện · Nhìn lại**, và menu tài khoản. Nút hỗ trợ khẩn cấp là hành động phụ luôn có.
- **Một quyết định mỗi màn hình.** Check-in từng câu một, mỗi câu một màn, có thanh tiến độ mềm và nút quay lại.
- Hiển thị dần (progressive disclosure): thông tin phụ nằm trong sheet hoặc mục mở rộng.
- **Quay lại luôn được**, có hoàn tác cho hành động xóa. Hành động phá hủy cần xác nhận bằng lời rõ nghĩa ("Xóa vĩnh viễn", không phải "OK").
- Màn hình rỗng, đang tải, và lỗi phải được thiết kế: mỗi cái có lời ấm, hình minh họa nhẹ, và một hành động tiếp theo. Không để màn hình trắng, không hiện lỗi thô kỹ thuật.
- Kích thước thử: iPhone SE (nhỏ), iPhone thường, iPhone Pro Max, và Android 360dp.

## 8. Component và trạng thái

Mỗi component phải có đủ trạng thái: **mặc định, nhấn, vô hiệu, đang tải, lỗi, và (nếu chọn được) đã chọn / có focus**.

Danh sách component cần có (xây một lần, dùng lại ở mọi nơi):

| Component | Ghi chú |
| --- | --- |
| `Button` (primary, secondary, ghost, care) | Bo 999, cao tối thiểu 52. `care` dành riêng cho hỗ trợ khẩn cấp |
| `Card` | Bo 16, bóng mềm, không viền đen |
| `OptionTile` / `Chip` | Chọn một hoặc nhiều, có trạng thái đã chọn rõ (màu + dấu tích) |
| `TextField`, `ChatInput` | Nhãn rõ, lỗi bằng chữ, nhiều dòng tự giãn |
| `Sheet` (bottom sheet) | Kéo để đóng, có điểm dừng, đóng bằng nút cho người không kéo được |
| `MoodSun` | Mặt trời nhỏ thay đổi theo mood (xem mục 10) |
| `ProgressArc` | Tiến độ dạng cung, thay thanh ngang |
| `Toast` | Ngắn, tự tắt, đọc được bằng trình đọc màn hình |
| `EmptyState` | Hình cung/mặt trời + một câu ấm + một hành động |
| `ChatBubble` | AI và người dùng khác nhau rõ, có chỉ báo "đang gõ" nhẹ |
| `CrisisBanner` | Luôn cố định, không tự đóng, nút gọi to rõ |

## 9. Giọng và nội dung (microcopy)

- Tiếng Việt tự nhiên: "mình", "bạn", câu ngắn. Không dịch thẳng từ tiếng Anh, không văn hoa.
- Dùng động từ nhẹ: *để ý, gọi tên, dừng lại, thả lỏng, chọn, quay lại*.
- Cấm: "bạn bị…", "triệu chứng", "bệnh", "phải", "ngay lập tức", dấu chấm than nhiều, ngôn ngữ ép buộc.
- Nút nói hành động cụ thể ("Bắt đầu check-in", "Kể tiếp"), không "Tiếp tục" mơ hồ khi có thể nói rõ hơn.
- Lỗi: nói chuyện gì xảy ra và làm gì tiếp, không đổ lỗi cho người dùng ("Mình chưa gửi được. Thử lại nhé").
- Chuỗi chữ để trong `src/data/*`, không viết cứng trong component, để sau này dịch được.
- Chi tiết giọng điệu và danh mục cảm xúc: `.codex/skills/mental-health-companion`.

### 9.1 Màn "Nói thật" ở onboarding (bắt buộc, nội dung gốc)

Hiện ra trước khi vào app, một màn riêng, chữ lớn dễ đọc, một nút "Mình hiểu rồi". Nội dung (sửa giọng được, giữ đủ 4 ý):

- Solen do một người làm một mình, miễn phí, không phải công ty hay cơ sở y tế.
- Không có ai đọc tin nhắn của bạn lúc bạn nhắn. Nếu bạn đang gặp nguy hiểm, mình không thể gọi giúp hay đến với bạn.
- AI trong Solen có thể nói chưa đúng, và không thay được bác sĩ hay người thân.
- Khi cần người thật, các đường dây này là của bên khác, bạn tự gọi nhé: (danh sách lấy từ `src/data/crisis_contacts.ts`).

Lưu ý: người xây app phải tự kiểm tra các số còn hoạt động và giờ nhận cuộc gọi trước khi phát hành, và xem quy định về dữ liệu cá nhân nhạy cảm (thông tin sức khỏe) áp dụng ở Việt Nam. Đây không phải tư vấn pháp lý.

## 10. Animation và tương tác

### 10.1 Nguyên tắc

1. **Có mục đích:** mỗi animation phải làm một trong ba việc: (a) cho biết chuyện gì vừa xảy ra, (b) dẫn mắt tới việc tiếp theo, (c) tạo cảm giác ấm và sống. Không có mục đích thì bỏ.
2. **Chậm và êm.** App này làm dịu, không làm hưng phấn. Không giật, không nảy mạnh, không nhấp nháy.
3. **Luôn ngắt được.** Người dùng chạm là animation nhường ngay, không bắt chờ.
4. **Vật lý:** dùng spring cho thao tác kéo thả và phản hồi chạm, dùng timing mềm cho chuyển cảnh.
5. **Tôn trọng "Giảm chuyển động" của hệ thống.** Khi bật: bỏ chuyển động dịch chuyển/co giãn, chỉ giữ mờ dần ngắn. Hiệu ứng thở (breathing) thay bằng đổi độ sáng chậm.
6. **Không bao giờ chặn đường hỗ trợ khẩn cấp** bằng animation.

### 10.2 Thông số chuẩn

| Loại | Thời lượng | Đường cong / spring |
| --- | --- | --- |
| Phản hồi chạm (nhấn nút) | 100 đến 150ms | scale 0.97, `easeOut` |
| Xuất hiện nhỏ (chip, toast) | 200 đến 250ms | `easeOut` |
| Chuyển màn hình | 300 đến 400ms | `easeInOut` mềm, trượt ngắn + mờ |
| Mở sheet | spring `damping 20, stiffness 180` | có thể kéo đóng |
| Hoàn thành check-in | 800 đến 1200ms | mặt trời mọc chậm, spring nhẹ |
| Hít thở | 4s vào, 6s ra | `easeInOut`, lặp được, tắt được |

- Hiện nhiều phần tử: xuất hiện **lần lượt cách nhau 40 đến 60ms**, tối đa 6 phần tử, tổng dưới 500ms.
- Không animation lặp vô hạn trừ bài thở, và bài thở phải do người dùng bắt đầu.

### 10.3 Những khoảnh khắc đặc trưng

- **Mặt trời (MoodSun):** nhân vật chính của app. Khi chọn mood, mặt trời nhích lên/xuống đường chân trời và đổi độ sáng. Hoàn thành check-in thì mặt trời mọc nhẹ. Không có mặt trời "buồn" hay "vui", chỉ có ánh sáng ở các mức khác nhau.
- **Check-in từng câu:** câu hiện ra từ dưới lên, câu cũ trượt đi nhẹ; chọn xong có tick mềm và rung nhẹ.
- **Chat:** tin nhắn AI hiện dần theo từng đoạn, không gõ từng chữ chậm như máy; chỉ báo "đang nghĩ" bằng ba chấm sáng mờ nhịp thở.
- **Chuyển sang chế độ an toàn:** không đổi giao diện đột ngột. Banner hỗ trợ trượt lên nhẹ và giữ nguyên chỗ.
- **Bài grounding / thở:** vòng cung nở co theo nhịp, có chữ hướng dẫn, nút dừng luôn thấy.

### 10.4 Haptics (`expo-haptics`)

- Nhẹ (`light`) khi chọn một lựa chọn. Thành công (`success`) khi hoàn thành. **Không rung khi lỗi, không rung liên tục, không rung ở màn khủng hoảng.**
- Người dùng tắt được. Tôn trọng cài đặt hệ thống.

### 10.5 Kỹ thuật

- Animation chạy trên **UI thread**: dùng `react-native-reanimated` (cài bằng `npx expo install`, kiểm tra phiên bản tương thích SDK 56 trong https://docs.expo.dev/versions/v56.0.0/ trước khi cài) và `react-native-gesture-handler` (đã có). Không dùng `Animated` của lõi RN cho cái mới.
- Chỉ animate `transform` và `opacity`. Không animate `width/height/margin` trong danh sách.
- Danh sách dài dùng `FlashList` hoặc `FlatList` đã tối ưu, không animate từng dòng khi cuộn.
- Hiệu ứng ánh sáng/gradient phức tạp: cân nhắc `@shopify/react-native-skia`, nhưng chỉ khi cần, và phải đo hiệu năng trên máy thật cấu hình thấp.
- Mục tiêu 60fps. Thử trên máy thật (đặc biệt Android tầm trung).

## 11. Trợ năng (accessibility)

- Mọi nút/ô có `accessibilityLabel` bằng tiếng Việt, `accessibilityRole`, và `accessibilityState`.
- Thứ tự đọc của VoiceOver/TalkBack theo đúng thứ tự trên màn hình. Thử thật bằng VoiceOver.
- Chữ co giãn tới 200%, bố cục không vỡ, không cắt chữ.
- Tương phản AA (mục 4). Không dùng chỉ màu để truyền thông tin.
- Hỗ trợ "Giảm chuyển động", "Giảm độ trong suốt", "Tăng tương phản" của hệ thống.
- Không có nội dung nhấp nháy quá 3 lần/giây.
- Mọi thao tác kéo, vuốt đều có cách thay thế bằng chạm.

## 12. Cấm "AI slop" (giao diện na ná mẫu tự sinh)

Cấm các dấu hiệu sau, nếu thấy thì làm lại:
- Gradient tím/xanh, lưới thẻ giống nhau xếp đều, hero chung chung, câu chào sáo rỗng.
- Emoji làm icon giao diện, icon nhiều bộ khác nhau, ảnh stock.
- Hiệu ứng kính mờ (glass) tràn lan, bóng và viền không nhất quán.
- Lorem ipsum, số liệu bịa, "Chào mừng đến với…" không có nội dung thật.
- Mọi thứ đều là thẻ bo tròn có bóng. Phân cấp phải đến từ cỡ chữ, khoảng cách, màu, không phải từ việc bọc khung.
- Animation "cho vui" không có mục đích.

Một thiết kế tốt: nhìn là biết đây là **Solen** (mặt trời, cung, xanh sage, thoáng), không thể nhầm với app khác.

## 13. Checklist hoàn thành cho mỗi màn hình

Chưa đạt hết thì chưa xong:

- [ ] Dùng token trong `theme.ts`, không có hex, không có số khoảng cách tùy ý
- [ ] Có đủ trạng thái: mặc định, nhấn, vô hiệu, đang tải, rỗng, lỗi
- [ ] Một việc chính, nút hành động chính trong tầm ngón cái
- [ ] Vùng chạm tối thiểu 44pt, khoảng cách 8pt
- [ ] Chữ thân 16pt, dấu tiếng Việt không bị cắt, đã thử Dynamic Type 200%
- [ ] Tương phản AA, đã thử cả chế độ sáng và tối
- [ ] Trình đọc màn hình đọc đúng và đủ
- [ ] Animation có mục đích, ngắt được, và có phiên bản "Giảm chuyển động"
- [ ] Nút hỗ trợ khẩn cấp truy cập được trong 2 chạm
- [ ] Không có từ ngữ chẩn đoán, ép buộc, hay gây tội lỗi
- [ ] Đã xem trên: iPhone SE, iPhone thường, Android 360dp
- [ ] Đã chạy thử trên máy thật hoặc simulator, 60fps, không giật

## 14. Quy tắc kỹ thuật

- Tất cả token ở `src/styles/design_tokens.ts` (viết lại theo mục 3 đến 6; xóa token cũ như `borderStrong` và các `shadowOffset` cứng).
- Component dùng chung ở `src/components/`, tên file `snake_case` như hiện tại. Mỗi component một file.
- Chuỗi chữ ở `src/data/*`. Không viết cứng chữ trong JSX.
- Không logic nghiệp vụ trong component hiển thị: gọi hook ở `src/hooks/`.
- Chạy `npx tsc --noEmit` trước khi coi là xong.
- Trước khi dùng một API Expo, đọc tài liệu đúng phiên bản: https://docs.expo.dev/versions/v56.0.0/ (theo `AGENTS.md`).

## 15. Quyết định đã chốt

1. **Bảng màu mở rộng:** nền `canvas` trắng ấm và điểm nhấn `dawn` ấm, đã dùng (xem `src/styles/design_tokens.ts`).
2. **Font:** Be Vietnam Pro (400, 500, 600), nạp bằng `@expo-google-fonts/be-vietnam-pro` trong `App.tsx`. Không đặt `fontWeight`, chọn họ font theo độ đậm.
3. **Điều hướng:** 3 tab **Hôm nay · Trò chuyện · Nhìn lại** (`src/components/tab_bar.tsx`). Check-in, bài thở và cài đặt mở toàn màn hình. Không dùng thư viện điều hướng, chỉ dùng state.
4. **Dark mode:** có từ đầu; `userInterfaceStyle` là `automatic`.
5. **MoodSun:** mặt trời đổi độ cao theo mood (`src/components/mood_sun.tsx`); không có mức "xấu", chỉ có ánh sáng khác nhau.
6. **Chi phí AI:** worker giới hạn 100 tin nhắn mỗi người mỗi ngày (giờ Việt Nam), đặt rộng để không chặn người đang cần nói chuyện; khi chạm giới hạn app nhắc số hỗ trợ.

## 16. Luồng khởi động và các nhánh đã chốt

Thứ tự: **Đăng nhập → hồ sơ (tên gọi, xác nhận 18+) → "Nói thật" (điều khoản) → mục tiêu (3 câu, bỏ qua được) → khung chính 3 tab.**

- **Từ 18 tuổi trở lên:** lưu thời điểm xác nhận và tên gọi (nếu có), trên máy và đồng bộ lên server. Không hỏi lại ở các lần mở sau.
- **Chưa đủ 18:** màn ấm áp, nút gọi 111, nút đăng xuất. Không lưu gì lên server. Có cờ **chỉ trên máy** để lần mở sau vẫn hiện màn này; có nút "Mình bấm nhầm, quay lại". Đây chỉ là rào mềm (xác nhận tuổi tự khai không chặn được ai muốn qua), không phải bảo đảm.
- **Bỏ qua tên:** tên lưu trống; AI không gọi tên (không lấy tên Google thay thế). Nút ghi "Bỏ qua" (không ghi "Để sau" vì chưa có chỗ đổi). **Bắt buộc khi làm Cài đặt:** có mục "Đổi cách gọi".
- Đổi nội dung "Nói thật" thì tăng `CONSENT_VERSION` trong `src/data/consent_content.ts` để hỏi lại mọi người.
