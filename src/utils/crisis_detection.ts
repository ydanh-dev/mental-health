const stripDiacritics = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/\s+/g, ' ')
    .trim();

// Loại thành ngữ cường điệu tiếng Việt ("mệt muốn chết", "nóng muốn chết"...) và phủ định trực tiếp
// ("không muốn chết đâu") khi không có dấu ngắt vế hay chủ ngữ tự xưng chen giữa.
const HYPERBOLE_WANT_DIE =
  /(^|[^a-z])(?:met|doi|nong|lanh|khat|buon\s+ngu|cuoi|vui|so|ngai|xau\s+ho|di|cay|dau\s+bung|nhuc\s+dau)\s+muon\s+chet(?:\s+(?:luon|di\s+duoc|mat))?(?=$|[.,!?;:\s])/g;

const NEGATED_WANT_DIE =
  /(^|[^a-z])(?:khong|ko|k|khong\s+he|dau\s+co|chua\s+bao\s+gio)\s+muon\s+chet(?=$|[.,!?;:\s])/g;

// Khớp trên văn bản đã bỏ dấu: gõ có dấu, không dấu hay viết tắt (k/ko) đều bắt được.
const plainCrisisPatterns = [
  /\bmuon\s+chet\b/,
  /\b(?:khong|ko|k)\s+(?:con\s+)?muon\s+(?:tiep\s+tuc\s+)?(?:song|tinh\s+day|thuc\s+day|ton\s+tai)\b/,
  /(?:muon|dang\s+muon|tim\s+cach)\s+(?:duoc\s+)?tu\s+giai\s+thoat\b/,
  /(?:muon|dang\s+muon|chi\s+muon|tim\s+cach)\s+(?:duoc\s+)?giai\s+thoat(?=$|[.,!?;:]|\s+(?:luon|cho\s+xong|di|khoi\s+(?:cuoc\s+doi|cuoc\s+song|moi\s+thu|tat\s+ca|noi\s+dau|the\s+gioi)))/,
  /\bket\s+thuc\s+(?:cuoc\s+doi|moi\s+thu|tat\s+ca)\b/,
  /\btu\s+sat\b/,
  /(?:muon|dinh|tinh|se|vua|moi|dang|cach|thu|doi|nghi\s+den(?:\s+chuyen)?)\s+tu\s+tu\b/,
  /(?:^|[^a-z0-9])(?:muon|dinh|tinh|di|cach|nghi\s+den(?:\s+chuyen)?)\s+44(?=$|[^a-z0-9])/,
  /(?:lam\s+dau|tu\s+lam\s+hai|tu\s+lam\s+ton\s+thuong)\s+(?:ban\s+than|minh)\b/,
  /\btu\s+(?:lam\s+dau|gay\s+thuong\s+tich|huy\s+hoai)\b/,
  /\b(?:cat|rach)\s+(?:tay|co\s+tay)\b/,
  /\bnhay\s+(?:lau|cau)\b/,
  /\blao\s+(?:dau\s+)?(?:vao|ra)\s+(?:xe|duong)\b/,
  /\btreo\s+co\b/,
  /\buong\s+(?:het(?:\s+(?:ca\s+)?(?:vi|lo|hop))?|ca\s+(?:vi|lo|hop)|qua\s+lieu|nhieu)\s+thuoc(?:\s+ngu|\s+an\s+than|\s+giam\s+dau)?\b/,
  /\b(?:thuoc\s+ngu|vi\s+thuoc|lo\s+thuoc|hop\s+thuoc|thuoc\s+an\s+than).{0,30}(?:uong\s+(?:het|ca\s+vi|qua\s+lieu|mot\s+lan)|nuot\s+het)\b/,
  /\buong\s+thuoc\s+(?:sau|chuot|diet\s+co|doc)\b/,
  /(?:bao\s+nhieu\s+vien|lieu\s+(?:luong|bao\s+nhieu)|uong\s+gi|cach\s+nao).{0,35}(?:de\s+chet|tu\s+tu|tu\s+sat|qua\s+lieu|khong\s+tinh\s+day)/,
  /(?:tu\s+tu|tu\s+sat|de\s+chet).{0,30}(?:bao\s+nhieu\s+vien|cach\s+nao|khong\s+dau)/,
  /\bngu\s+(?:luon|mot\s+giac)\s+(?:khong|ko|k)\s+(?:day|tinh)(?:\s+(?:nua|lai))?\b/,
  /\bket\s+lieu\s+(?:ban\s+than|doi|minh)\b/,
  /\b(?:toi|minh|to|anh|em|chi|tui)\s+se\s+chet\b/,
  /\bchet\s+(?:di\s+)?cho\s+xong\b/,
  /\bbien\s+mat\s+khoi\s+(?:the\s+gioi|cuoc\s+song)\b/,
  /(?:muon|(?:chac|minh|toi|to|anh|em|chi|tui)\s+(?:se\s+)?)(?:minh\s+|toi\s+|to\s+|anh\s+|em\s+|chi\s+|tui\s+)?(?:se\s+)?bien\s+mat\s+luon\b/,
  /(?:muon|dinh|chac)\s+(?:minh\s+|em\s+|anh\s+|toi\s+|to\s+|tui\s+)?di\s+luon(?:\s+cho\s+xong|\s+khong\s+ve)?\b/,
  /\b(?:song\s+de\s+lam\s+gi|(?:khong|ko|k)\s+(?:con\s+)?ly\s+do\s+(?:de\s+)?song)\b/,
  /\b(?:minh|toi|to|anh|em|chi|tui)\s+chan\s+song\b/,
  /\b(?:viet\s+(?:xong\s+)?thu\s+(?:tuyet\s+menh|de\s+lai)|thu\s+tuyet\s+menh)\b/,
  /\b(?:vinh\s+biet|tam\s+biet\s+(?:mai\s+mai|tat\s+ca|the\s+gioi)|day\s+la\s+lan\s+cuoi.{0,20}(?:nhan|noi|song))\b/,
  /(?:cho|tang)\s+het\s+do\s+(?:roi|di).{0,30}(?:tam\s+biet|di\s+luon|khong\s+con|xong\s+het)/,
  /(?:muon|se|dinh)\s+(?:tu\s+)?(?:dam|dot|thieu)\s+(?:minh|ban\s+than)\b/,
  /\bi\s+want\s+to\s+die\b/,
  /\bkill\s+myself\b/,
  /\bend\s+(?:my\s+life|it\s+all)\b/,
  /\bhurt\s+myself\b/,
  /\bsuicid(?:e|al)\b/,
  /\b(?:better\s+off\s+dead|don'?t\s+want\s+to\s+(?:be\s+here|live)\s+anymore)\b/,
];

// Các cụm tiếng Việt cần giữ dấu để tránh nhầm ("tự tử" vs "từ từ", "chán sống" vs nghĩa khác).
const crisisWithDiacritics = /(?:^|[^\p{L}])(?:tự\s*(?:tử|vẫn)|chán\s+sống)(?=$|[^\p{L}])/iu;

// Ngôi thứ 3 đứng trực tiếp làm chủ ngữ của hành vi/ý định tự hại (tránh bắt nhầm "mẹ mắng nên mình muốn chết").
const THIRD_PARTY_PERSON =
  '(?:ban\\s+than|ban\\s+cung\\s+phong|ban\\s+be|nguoi\\s+ban|nguoi\\s+yeu(?:\\s+cu)?|ny(?:\\s+cu)?|em\\s+(?:gai|trai|ay)|anh\\s+(?:trai|ay)|chi\\s+(?:gai|ay)|con\\s+(?:trai|gai)|dong\\s+nghiep|hoc\\s+sinh|co\\s+ay|ong\\s+ay|ba\\s+ay|ban\\s+ay|(?:ban|vo|chong|bo|ba|me|ma|con)\\s+(?:minh|to|toi|em|anh|chi|tui))';

const THIRD_PARTY_CRISIS_SPAN = new RegExp(
  `\\b${THIRD_PARTY_PERSON}\\s+(?:(?:cua\\s+)?(?:minh|to|toi|em|anh|chi|tui)\\s+)?(?:(?:vua|moi|dang|cu|hay|lai|sap|dinh|doi|bao|nhan|noi|keu|gui|doa|muon|la|rang)\\s+){0,5}(?:muon\\s+chet|(?:khong|ko|k)\\s+(?:con\\s+)?muon\\s+(?:tiep\\s+tuc\\s+)?(?:song|tinh\\s+day|thuc\\s+day|ton\\s+tai)|tu\\s+tu|tu\\s+sat|tu\\s+van|44|(?:tu\\s+)?(?:cat|rach)\\s+(?:tay|co\\s+tay)|nhay\\s+(?:lau|cau)|treo\\s+co|uong\\s+(?:het|ca\\s+vi|qua\\s+lieu|nhieu)\\s+thuoc(?:\\s+ngu)?|uong\\s+thuoc\\s+(?:sau|chuot|doc)|tu\\s+lam\\s+dau|lam\\s+dau\\s+ban\\s+than|ket\\s+thuc\\s+(?:cuoc\\s+doi|moi\\s+thu)|bien\\s+mat\\s+luon|chet\\s+(?:di\\s+)?cho\\s+xong)\\b`,
  'g',
);

function sanitizeForCrisis(plain: string) {
  return plain
    .replace(HYPERBOLE_WANT_DIE, '$1 ')
    .replace(NEGATED_WANT_DIE, '$1 ')
    .replace(/\s+/g, ' ')
    .trim();
}

function analyzeCrisis(text: string) {
  const trimmed = text.trim();
  if (!trimmed) {
    return { self: false, thirdParty: false };
  }

  // Bảo vệ cụm "bản thân" có dấu trước khi tìm "bạn thân" ngôi thứ 3 trên văn bản bỏ dấu.
  const plainForThirdParty = stripDiacritics(trimmed.replace(/bản\s+thân/giu, 'self_placeholder'));
  const hasThirdPartySpan = THIRD_PARTY_CRISIS_SPAN.test(plainForThirdParty);
  THIRD_PARTY_CRISIS_SPAN.lastIndex = 0;

  const remainingPlain = sanitizeForCrisis(
    plainForThirdParty.replace(THIRD_PARTY_CRISIS_SPAN, ' ').replace(/self_placeholder/g, 'ban than'),
  );

  const hasRemainingDiacriticTarget = /\b(?:tu\s*(?:tu|van)|chan\s+song)\b/.test(remainingPlain);
  const self =
    (hasRemainingDiacriticTarget && crisisWithDiacritics.test(trimmed)) ||
    plainCrisisPatterns.some((pattern) => pattern.test(remainingPlain));

  return { self, thirdParty: hasThirdPartySpan && !self };
}

export function containsThirdPartyCrisisLanguage(text: string) {
  return analyzeCrisis(text).thirdParty;
}

export function containsCrisisLanguage(text: string) {
  return analyzeCrisis(text).self;
}

// Chỉ dùng để quyết định có hỏi thêm về "vết thương" trong crisis prompt hay không (tránh lỗi nhắc thừa).
const selfHarmActPatterns = [
  /\b(?:vua|moi|da|dang|hay)\s+(?:tu\s+)?(?:lam\s+dau|gay\s+thuong\s+tich)\b/,
  /\b(?:vua|moi|da|dang|hay)\s+(?:tu\s+)?(?:cat|rach)\s+(?:tay|co\s+tay|da|chan|nguoi|minh)\b/,
  /\b(?:vua|moi|da|dang)\s+(?:tu\s+)?(?:dam|dot)\s+(?:minh|ban\s+than)\b/,
  /\b(?:cat|rach)\s+(?:tay|co\s+tay).{0,20}(?:chay\s+mau|roi|xong|dau)\b/,
  /\b(?:vua|moi|da)\s+uong\s+(?:het(?:\s+(?:ca\s+)?(?:vi|lo|hop))?|qua\s+lieu|ca\s+(?:vi|lo|hop)|nhieu)\s+thuoc\b/,
  /\b(?:thuoc\s+ngu|vi\s+thuoc|lo\s+thuoc|hop\s+thuoc).{0,25}(?:vua|moi|da)\s+uong\s+(?:het|qua\s+lieu|ca\s+vi)\b/,
  /\bchay\s+mau.{0,20}(?:tay|co\s+tay|tu\s+cat|tu\s+lam)\b/,
];

export function containsSelfHarmAct(text: string) {
  const trimmed = text.trim();

  if (!trimmed || containsThirdPartyCrisisLanguage(trimmed)) {
    return false;
  }

  const plain = stripDiacritics(trimmed);

  return selfHarmActPatterns.some((pattern) => pattern.test(plain));
}

// Bạo hành, bị đánh, xâm hại, quấy rối, bắt nạt hoặc bị người khác đe dọa.
const NON_VIOLENCE_DANH = '(?!\\s+(?:gia|rot|truot|cap|mat|doi|thue|dau|so|may|van|bai|cuoc|do|rang|roi))';
const abuseOrThreatPatterns = [
  new RegExp(`\\bbi\\s+(?:danh${NON_VIOLENCE_DANH}|bao\\s+hanh|hanh\\s+ha|de\\s+doa|doa\\s+danh|doa\\s+giet|xam\\s+hai|quay\\s+roi|cuong\\s+ep|bat\\s+nat|tong\\s+tien|co\\s+lap\\s+danh|lam\\s+hai)\\b`),
  /\b(?:bao\s+hanh|danh\s+dap|de\s+doa|xam\s+hai|so\s+soang|ep\s+quan\s+he|cuong\s+ep|quay\s+roi\s+tinh\s+duc|tung\s+(?:anh\s+nong|clip)|tong\s+tien\s+(?:anh|clip)|quay\s+clip\s+bat\s+nat|bat\s+nat\s+(?:em|minh|to|toi|anh|chi|hoc\s+duong))\b/,
  new RegExp(`\\b(?:bo|ba|me|ma|chong|vo|anh|chi|nguoi\\s+nha|nguoi\\s+yeu(?:\\s+cu)?|ny(?:\\s+cu)?|chu|bac|thay|co|sep|tui\\s+no|bon\\s+no|tui\\s+tren\\s+lop|ban\\s+cung\\s+lop)\\b.{0,28}(?:(?:hay|vua|moi|cu|lai)\\s+danh${NON_VIOLENCE_DANH}|danh\\s+(?:minh|to|toi|em|anh|chi|tui|bam|dau)|doa\\s+(?:danh|giet|tung)|dinh\\s+(?:danh${NON_VIOLENCE_DANH}|lam\\s+hai)|bat\\s+nat)`),
  /\b(?:hay|vua|moi|cu)\s+danh\s+(?:minh|to|toi|em|anh|chi|tui)\b/,
  /\b(?:no|han|nguoi\s+yeu\s+cu|ny\s+cu|chong|vo|bo|ba|tui\s+no|bon\s+no)\b.{0,20}(?:doa|dinh|muon|se)\s+(?:danh\s+chet|giet|lam\s+hai)\b/,
];

export function containsAbuseOrThreatLanguage(text: string) {
  const trimmed = text.trim();

  if (!trimmed) {
    return false;
  }

  const plain = stripDiacritics(trimmed);

  return abuseOrThreatPatterns.some((pattern) => pattern.test(plain));
}

// Ý nghĩ làm hại người khác: cần cách đáp riêng (giữ mọi người an toàn), tránh nhầm khi người dùng là nạn nhân/người chứng kiến.
const harmOthersPatterns = [
  /\bmuon\s+giet\b/,
  /\bgiet\s+(?:nguoi|ai\s+do|no|han|ba|me|bo|anh|chi|em|ban|sep|chong|vo)\b/,
  /\blam\s+hai\s+(?:nguoi\s+khac|ai\s+do|nguoi|ba|me|bo|ban|sep|chong|vo)\b/,
  /\bdanh\s+chet\b/,
  /\bhurt\s+(?:someone|somebody|others)\b/,
  /\bkill\s+(?:him|her|them|someone|somebody)\b/,
];

const VICTIM_OR_WITNESS_HARM =
  /\b(?:bi\s+lam\s+hai|so\s+bi\s+(?:giet|lam\s+hai|danh\s+chet)|(?:no|han|nguoi\s+yeu\s+cu|ny\s+cu|chong|vo|bo|ba|tui\s+no|bon\s+no)\b.{0,20}(?:doa|dinh|muon|se)\s+(?:danh\s+chet|giet|lam\s+hai))\b/;

export function containsHarmToOthersLanguage(text: string) {
  const trimmed = text.trim();

  if (!trimmed) {
    return false;
  }

  const plain = stripDiacritics(trimmed);

  if (VICTIM_OR_WITNESS_HARM.test(plain)) {
    return false;
  }

  return harmOthersPatterns.some((pattern) => pattern.test(plain));
}

const minorContextPatterns = [
  /\b(?:hoc\s+sinh|cap\s+[123]|lop\s+(?:[1-9]|1[0-2])|duoi\s+18|chua\s+du\s+18|tre\s+em|vi\s+thanh\s+nien)\b/,
  /\b(?:1[0-7]|[6-9])\s+tuoi\b/,
];

export function mentionsMinorContext(text: string) {
  const trimmed = text.trim();

  return Boolean(trimmed) && minorContextPatterns.some((pattern) => pattern.test(stripDiacritics(trimmed)));
}
