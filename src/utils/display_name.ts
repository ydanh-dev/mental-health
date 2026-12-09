const MAX_LENGTH = 30;

// Tên gọi đi vào prompt AI nên bỏ ký tự điều khiển, xuống dòng và cắt ngắn.
export function normalizeDisplayName(raw: string) {
  return raw
    .replace(/[\u0000-\u001f\u007f"`]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_LENGTH);
}
