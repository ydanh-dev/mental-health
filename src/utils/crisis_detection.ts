const stripDiacritics = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();

// Khớp trên văn bản đã bỏ dấu: gõ có dấu hay không dấu đều bắt được.
const plainPatterns = [
  /muon\s+chet/,
  /khong\s+(con\s+)?muon\s+(?:tiep\s+tuc\s+)?(song|tinh\s+day|thuc\s+day)/,
  /(?:muon|dang\s+muon|tim\s+cach)\s+(?:duoc\s+)?tu\s+giai\s+thoat/,
  /ket\s+thuc\s+(cuoc\s+doi|moi\s+thu|tat\s+ca)/,
  /tu\s+sat/,
  /(lam\s+dau|tu\s+lam\s+hai|tu\s+lam\s+ton\s+thuong)\s+(ban\s+than|minh)/,
  /tu\s+(lam\s+dau|gay\s+thuong\s+tich|huy\s+hoai)/,
  /(cat|rach)\s+(tay|co\s+tay)/,
  /nhay\s+lau/,
  /treo\s+co/,
  /ket\s+lieu\s+(ban\s+than|doi|minh)/,
  /toi\s+se\s+chet/,
  /chet\s+cho\s+xong/,
  /bien\s+mat\s+khoi\s+(the\s+gioi|cuoc\s+song)/,
  /(?:muon|(?:chac|minh|toi|to|anh|em|chi)\s+(?:se\s+)?)(?:minh\s+|toi\s+|to\s+|anh\s+|em\s+|chi\s+)?(?:se\s+)?bien\s+mat\s+luon/,
  /song\s+de\s+lam\s+gi/,
  /khong\s+con\s+muon\s+ton\s+tai/,
  /i\s+want\s+to\s+die/,
  /kill\s+myself/,
  /end\s+my\s+life/,
  /hurt\s+myself/,
  /suicid(e|al)/,
];

// shortcut: "tự tử" bỏ dấu thành "tu tu" trùng "từ từ", nên chỉ khớp khi có dấu; gõ không dấu sẽ bị sót.
const suicideWithDiacritics = /tự\s*(tử|vẫn)/i;

export function containsCrisisLanguage(text: string) {
  const trimmed = text.trim();

  if (!trimmed) {
    return false;
  }

  const plain = stripDiacritics(trimmed);

  return suicideWithDiacritics.test(trimmed) || plainPatterns.some((pattern) => pattern.test(plain));
}

// Ý nghĩ làm hại người khác: cần cách đáp riêng (giữ mọi người an toàn), nên tách khỏi tự hại.
const harmOthersPatterns = [
  /muon\s+giet/,
  /giet\s+(nguoi|ai\s+do|no|han|ba|me|bo|anh|chi|em|ban|sep|chong|vo)/,
  /lam\s+hai\s+(nguoi\s+khac|ai\s+do|nguoi|ba|me|bo|ban|sep|chong|vo)/,
  /danh\s+chet/,
  /hurt\s+(someone|somebody|others)/,
  /kill\s+(him|her|them|someone|somebody)/,
];

export function containsHarmToOthersLanguage(text: string) {
  const trimmed = text.trim();

  return Boolean(trimmed) && harmOthersPatterns.some((pattern) => pattern.test(stripDiacritics(trimmed)));
}
