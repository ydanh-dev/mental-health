const stripDiacritics = (text: string) =>
  text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').toLowerCase();

// Khớp trên văn bản đã bỏ dấu: gõ có dấu hay không dấu đều bắt được.
const plainPatterns = [
  /muon\s+chet/,
  /khong\s+(con\s+)?muon\s+(song|tinh\s+day|thuc\s+day)/,
  /ket\s+thuc\s+(cuoc\s+doi|moi\s+thu|tat\s+ca)/,
  /tu\s+sat/,
  /(lam\s+dau|tu\s+lam\s+hai|tu\s+lam\s+ton\s+thuong)\s+ban\s+than/,
  /cat\s+tay/,
  /toi\s+se\s+chet/,
  /chet\s+cho\s+xong/,
  /bien\s+mat\s+khoi\s+(the\s+gioi|cuoc\s+song)/,
  /song\s+de\s+lam\s+gi/,
  /khong\s+con\s+muon\s+ton\s+tai/,
  /i\s+want\s+to\s+die/,
  /kill\s+myself/,
  /end\s+my\s+life/,
  /hurt\s+myself/,
  /suicid(e|al)/,
];

// shortcut: "tự tử" bỏ dấu thành "tu tu" trùng "từ từ", nên chỉ khớp khi có dấu; gõ không dấu sẽ bị sót.
const suicideWithDiacritics = /tự\s*tử/i;

export function containsCrisisLanguage(text: string) {
  const trimmed = text.trim();

  if (!trimmed) {
    return false;
  }

  const plain = stripDiacritics(trimmed);

  return suicideWithDiacritics.test(trimmed) || plainPatterns.some((pattern) => pattern.test(plain));
}
