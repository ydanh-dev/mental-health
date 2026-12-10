// Kho câu nhắn nhỏ cho Home và widget. Ngắn, như bạn nhắn tin, không khuyên bảo, không hứa hẹn.
const light = [
  'Hôm nay nắng đẹp, ra ngoài hít thở chút nhé.',
  'Thấy bạn ổn là mình vui lắm.',
  'Hôm nay làm gì cũng được, miễn bạn thấy thoải mái.',
  'Ăn món gì ngon ngon thưởng cho mình đi.',
  'Có chuyện vui thì kể mình nghe với.',
  'Đi chậm thôi, hôm nay đâu có gì gấp.',
  'Uống nước chưa? Rồi cười một cái nào.',
  'Mở cửa sổ ra đi, gió đẹp lắm.',
  'Bạn giỏi hơn bạn tưởng đó.',
  'Vui thì cứ vui hết cỡ.',
  'Làm xong một việc nhỏ là hôm nay đã đủ điểm rồi.',
  'Bật bài bạn thích lên đi.',
  'Mình thích những hôm bạn tươi như vầy.',
  'Đi bộ một vòng cho khoẻ người nhé.',
  'Ngày khó bạn còn qua được, huống chi hôm nay.',
  'Hôm nay đáng nhớ đó, nhớ ghi lại nha.',
  'Hít một hơi thật sâu, thấy dễ chịu chưa?',
  'Cảm ơn bạn đã ghé thăm mình.',
  'Có người đang nhớ bạn đó, nhắn cho họ đi.',
  'Cứ giữ nhịp này nhé.',
];

const mixed = [
  'Hôm nay lên xuống thất thường cũng không sao.',
  'Từ từ thôi, nắng rồi sẽ lên.',
  'Chưa ổn hẳn cũng được nghỉ mà.',
  'Xong việc nhỏ này rồi ngồi nghỉ chút nhé.',
  'Mệt thì cứ mệt, có mình đây.',
  'Hôm nay qua được là giỏi rồi.',
  'Uống ly nước ấm đi bạn.',
  'Có hôm phải đi chậm lại, hôm nay là vậy.',
  'Bạn đã cố gắng nhiều rồi đó.',
  'Chưa hiểu mình đang thấy gì cũng không sao.',
  'Thở ra thật dài nào, rồi tính tiếp.',
  'Mỗi bước nhỏ đều tính là đi tiếp.',
  'Việc chưa xong để mai làm cũng được.',
  'Nghỉ năm phút đi, việc không chạy đâu.',
  'Không phải ngày nào cũng phải có câu trả lời.',
  'Kể mình nghe đi, kể gì cũng được.',
  'Hôm nay nhẹ tay với mình một chút nhé.',
  'Ngồi cạnh cửa sổ một lúc cũng đỡ lắm.',
  'Bạn vẫn ở đây, vậy là tốt rồi.',
  'Mai trời sẽ khác thôi.',
];

const heavy = [
  'Hôm nay nặng thì mình ngồi cạnh bạn.',
  'Không cần gồng một mình đâu.',
  'Chỉ cần thở thôi cũng đủ rồi.',
  'Nhắn cho ai đó bạn tin nhé, một câu thôi cũng được.',
  'Cảm giác này rồi sẽ qua, dù chưa phải lúc này.',
  'Buồn không có nghĩa là yếu.',
  'Ngồi xuống, uống ngụm nước, từ từ thôi.',
  'Mình mừng vì bạn vẫn ở đây.',
  'Không cần làm gì hết, kể mình nghe là được.',
  'Một hơi thở dài, rồi thêm một hơi nữa.',
  'Nếu thấy quá sức, hãy gọi cho một người thật nhé.',
  'Lúc này chưa cần cố gì thêm đâu.',
  'Bạn xứng đáng được đối xử dịu dàng, kể cả bởi chính bạn.',
  'Đêm dài thì mình thức cùng bạn.',
  'Chưa ổn cũng không sao.',
  'Mình ở đây, không đi đâu hết.',
  'Làm một việc thôi: uống nước rồi nghỉ.',
  'Không ai bỏ bạn lại đâu.',
  'Buồn thì cứ buồn, đừng ép mình vui.',
  'Cảm ơn bạn đã không bỏ cuộc hôm nay.',
];

// Hạt giống theo ngày địa phương: cả ngày cùng một câu, qua ngày tự đổi.
function seedOf(date: Date) {
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
  let hash = 0;

  for (const char of key) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }

  return hash;
}

// who5Pct: mức WHO-5 gần nhất (0 đến 100), thiếu thì coi là lưng chừng. step: lần chạm trong ngày, mỗi lần ra câu kế.
export function quoteFor(who5Pct: number | undefined, date = new Date(), step = 0) {
  const pool = who5Pct === undefined ? mixed : who5Pct >= 72 ? light : who5Pct >= 50 ? mixed : heavy;

  return pool[(seedOf(date) + step) % pool.length];
}

