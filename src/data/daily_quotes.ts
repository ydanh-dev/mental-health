// Kho câu nhắn nhỏ cho Home và widget. Ngắn, như bạn nhắn tin, không khuyên bảo, không hứa hẹn.
const light = [
  'Hôm nay có gì làm bạn vui không?',
  'Có món nào gần đây bạn muốn ăn lại không?',
  'Bạn muốn dành thời gian rảnh cho việc gì?',
  'Có bài hát nào bạn nghe mãi vẫn thích không?',
  'Gần đây bạn thích làm gì nhất?',
  'Có chuyện vui thì kể mình nghe với nhé.',
  'Bạn đang mong đến dịp nào nhất?',
  'Cảm ơn bạn đã ghé thăm mình.',
  'Gần đây có chuyện gì làm bạn bật cười không?',
  'Hôm nay bạn muốn dành thời gian cho ai?',
  'Có nơi nào bạn muốn ghé lại không?',
  'Lần gần nhất bạn cười thật vui là khi nào?',
  'Bạn có muốn kể về một người bạn quý không?',
  'Bạn thích nhất lúc nào trong ngày?',
  'Bạn muốn thử làm điều gì lần đầu tiên?',
  'Cuối tuần này bạn muốn làm gì?',
  'Có điều gì bạn vừa làm được mà thấy tự hào không?',
  'Dạo này bạn hay nghe nhạc gì?',
  'Món ăn nào làm bạn nhớ nhà?',
  'Bạn muốn nhớ điều gì nhất về hôm nay?',
];

const mixed = [
  'Hôm nay bạn thấy thế nào?',
  'Dạo này bạn ngủ có ngon không?',
  'Hôm nay có việc gì khiến bạn bận tâm không?',
  'Bạn muốn kể chuyện gì trước?',
  'Bạn có thời gian nghỉ ngơi hôm nay không?',
  'Bạn đang nghĩ đến điều gì vậy?',
  'Có chuyện gì bạn muốn nói mà chưa có dịp không?',
  'Bạn có thể bắt đầu bằng một câu thôi nhé.',
  'Hôm nay bạn có gặp ai thú vị không?',
  'Có chuyện gì bạn muốn kể lại từ đầu không?',
  'Bạn đang mong điều gì ở ngày mai?',
  'Dạo này bạn muốn có thêm thời gian cho việc gì?',
  'Bạn có muốn kể về buổi sáng của mình không?',
  'Có điều gì khiến bạn phân vân không?',
  'Bạn thấy công việc hoặc việc học dạo này thế nào?',
  'Hôm nay có lúc nào bạn thấy thoải mái không?',
  'Bạn muốn dành vài phút để nghỉ không?',
  'Có chuyện gì gần đây làm bạn bất ngờ không?',
  'Bạn có muốn kể về một người vừa gặp không?',
  'Bạn muốn làm gì sau khi xong việc hôm nay?',
];

const heavy = [
  'Nếu muốn tâm sự, bạn cứ nhắn mình nhé.',
  'Có việc gì bạn muốn nhờ ai đó giúp không?',
  'Bạn cứ kể từ từ, không cần vội nhé.',
  'Dạo này điều gì khiến bạn lo nhất?',
  'Nếu bạn mệt, nghỉ một chút cũng được nhé.',
  'Bạn không cần phải cố tỏ ra vui đâu.',
  'Bạn có muốn gọi cho người mình tin tưởng không?',
  'Bạn chỉ cần kể những gì bạn muốn nói thôi nhé.',
  'Bạn chưa muốn kể ngay cũng không sao.',
  'Bạn có thể nhờ ai đó ở bên một lúc nếu muốn.',
  'Lúc này bạn cần người nghe hay muốn cùng tìm cách giải quyết?',
  'Bạn không cần giải thích hết trong một lần đâu.',
  'Có điều gì bạn muốn người khác hiểu về mình không?',
  'Bạn có thể nói rằng bạn cần nghỉ một chút.',
  'Chuyện gì làm bạn suy nghĩ nhiều nhất gần đây?',
  'Bạn có thể đổi chủ đề bất cứ lúc nào nhé.',
  'Chưa biết bắt đầu từ đâu cũng không sao.',
  'Bạn có muốn kể về giấc ngủ gần đây không?',
  'Bạn có thể nói thẳng khi thấy không thoải mái.',
  'Nếu chưa muốn nói, bạn cứ nghỉ một chút nhé.',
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

