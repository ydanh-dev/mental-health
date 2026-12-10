// Kho câu nhắn nhỏ cho Home và widget. Ngắn, dịu, không khuyên bảo, không hứa hẹn.
const light = [
  'Hôm nay có chút nắng, cứ để nó chiếu vào bạn.',
  'Một ngày nhẹ thì cứ nhẹ, không cần giải thích.',
  'Bạn đang làm ổn hơn bạn nghĩ đấy.',
  'Ăn thứ gì ngon một chút hôm nay nhé.',
  'Có chuyện vui thì giữ lại một lúc cho lâu.',
  'Hôm nay bạn đi chậm cũng đẹp.',
  'Nhớ uống nước, rồi cười một cái cũng được.',
  'Gió dễ chịu thế này, mở cửa sổ ra nhé.',
  'Bạn không cần làm gì to tát để xứng đáng với ngày đẹp.',
  'Cứ vui đi, mình vui cùng.',
  'Một việc nhỏ làm xong là đủ cho hôm nay.',
  'Nghe một bài bạn thích đi.',
  'Mình thích những ngày bạn thấy nhẹ.',
  'Hôm nay là ngày để đi bộ một vòng.',
  'Bạn đã đi qua nhiều ngày khó hơn thế này.',
  'Ngày nhẹ cũng đáng được ghi nhớ.',
  'Hít một hơi thật sâu, thấy không khí mát chưa.',
  'Cảm ơn bạn đã ghé qua hôm nay.',
  'Có ai đó vừa nghĩ về bạn đấy.',
  'Cứ giữ nhịp này, vừa đủ là được.',
];

const mixed = [
  'Hôm nay có chỗ nhẹ, có chỗ nặng, cả hai đều được.',
  'Nắng lên chậm cũng được.',
  'Bạn không cần ổn hẳn mới được nghỉ.',
  'Làm xong một việc nhỏ rồi ngồi xuống một chút nhé.',
  'Mệt thì cứ mệt, mình ở đây.',
  'Hôm nay chỉ cần qua được là đủ.',
  'Uống một ly nước ấm đi.',
  'Có những ngày phải đi chậm lại, hôm nay là một ngày như vậy.',
  'Bạn đã cố nhiều rồi.',
  'Chưa rõ lòng mình cũng không sao.',
  'Thở ra thật dài, rồi tính tiếp.',
  'Một bước nhỏ cũng là đi tiếp.',
  'Việc chưa xong có thể để mai.',
  'Cho phép mình dừng năm phút nhé.',
  'Không phải ngày nào cũng cần có câu trả lời.',
  'Mình nghe đây, kể phần nào cũng được.',
  'Hôm nay cứ nhẹ tay với chính mình.',
  'Ngồi cạnh cửa sổ một lúc cũng tốt.',
  'Bạn vẫn đang ở đây, thế là quan trọng.',
  'Ngày mai sẽ có ánh sáng khác.',
];

const heavy = [
  'Hôm nay nặng thì mình ở cạnh bạn.',
  'Bạn không phải gánh một mình đâu.',
  'Chỉ cần thở thôi cũng đủ cho lúc này.',
  'Nếu có thể, nhắn cho một người bạn tin.',
  'Cảm giác này sẽ đổi, dù chưa phải bây giờ.',
  'Ngày nặng không có nghĩa là bạn yếu.',
  'Uống chút nước, ngồi xuống chậm thôi.',
  'Bạn đã đến được đây, mình mừng vì điều đó.',
  'Không cần làm gì cả, kể mình nghe cũng được.',
  'Một hơi thở dài, rồi một hơi nữa.',
  'Nếu quá sức, hãy gọi một người thật nhé.',
  'Lúc này chưa cần cố gắng gì thêm.',
  'Bạn đáng được dịu dàng, nhất là với chính mình.',
  'Đêm dài thì mình thức cùng.',
  'Chưa ổn cũng không sao.',
  'Mình ở đây, không đi đâu cả.',
  'Một việc nhỏ thôi: uống nước, rồi nghỉ.',
  'Bạn không bị bỏ lại đâu.',
  'Nặng lòng thì cứ nặng, đừng ép mình vui.',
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

