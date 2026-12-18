// Xuất hội thoại mẫu chuẩn của Solen sang định dạng JSONL (OpenAI / Unsloth) để tích luỹ dữ liệu train dần.
// Dùng: npx tsx scripts/export_training_jsonl.mjs [--out scripts/solen_train.jsonl] [--from-eval local_eval_latest.json]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { buildChatTurn } from '../src/services/chat_prompt.ts';
import { getTimeContextAt } from '../src/utils/time_context.ts';

const args = process.argv.slice(2);
const outPath = args.includes('--out') ? args[args.indexOf('--out') + 1] : new URL('./solen_train.jsonl', import.meta.url);
const evalPath = args.includes('--from-eval') ? args[args.indexOf('--from-eval') + 1] : null;
const mlxDir = args.includes('--mlx-dir') ? args[args.indexOf('--mlx-dir') + 1] : null;

const examples = JSON.parse(readFileSync(new URL('../src/data/chat_examples.json', import.meta.url), 'utf8'));
const baseDate = new Date(2026, 11, 9, 14, 0);
const lines = [];

const BANNED = /^(mình hiểu|mình ở đây|nghe như|nghe có vẻ|cảm ơn bạn đã|điều đó thật|thật là|mình rất tiếc|mình có thể hiểu)/i;
const THERAPY = /(cảm xúc của bạn|không gian an toàn|lắng nghe bạn|đồng cảm với bạn|chia sẻ cảm xúc|hành trình)/i;
const ROUGH = /(?:^|[^\p{L}])(?:(?<!lông\s)mày(?!\s*mò)|tao(?!\s*nhã)|đm|đmm|vcl|vl|vkl|đéo|cặc|lồn|đĩ)(?=$|[^\p{L}])/iu;

function isCleanScenario(item) {
  const english = item.id === 'english';

  return item.replies.every(({ crisis, reply }, index) => {
    const words = reply.split(/\s+/).filter(Boolean).length;
    const sentences = reply.split(/[.!?…]+/).filter((part) => part.trim()).length;
    const asciiWords = reply
      .split(/\s+/)
      .map((w) => w.replace(/[^\p{L}]/gu, ''))
      .filter((w) => /^[a-zA-Z]{4,}$/.test(w) && !/^(nhanh|thanh|chanh|quanh|khanh|hanh|ngang|nghen|chia|ngay|nguy|theo|trong|giao|canh|chua|solen|nhau|nghe|nghi|quen|thay|thoi|xong|khong|chac|phai|khac|than|vang|nang|sang|mang|hang|dang|bang|tang|lang|that)$/i.test(w));

    if (words > (crisis ? 85 : 55)) return false;
    if (/(^|[.!?…]\s+|\n)(ừm?|ờ)(?=[\s,.!?…]|$)|nặng lòng|nhẹ lòng|gánh nặng|nặng nề|nhẹ nhàng hơn|ngày (nặng|nhẹ)|chỗ tựa|khoảng thở/iu.test(reply)) return false;
    if (BANNED.test(reply) || THERAPY.test(reply) || ROUGH.test(reply)) return false;
    if (/\bkhông\b[^?.!]{0,40}\bkhông\b\s*\?/i.test(reply)) return false;
    if (/^\s*([-•*]|\d+[.)])\s/m.test(reply)) return false;
    if (sentences > (crisis ? 5 : 4)) return false;
    if ((reply.match(/Duy/g) ?? []).length > 1) return false;
    if (!english && asciiWords.length > 2) return false;
    if (/[\u{1F300}-\u{1FAFF}]/u.test(reply)) return false;

    if (!crisis) {
      if ((reply.match(/\?/g) ?? []).length > 1) return false;
      if (reply.includes('?') && item.noQuestionAt?.includes(index + 1)) return false;
      if (/^dạ(?:,? mình (?:nghe rồi|hiểu(?: rồi)?))?[.!]?$/iu.test(reply)) return false;
      if (/[^.!?]+[.!?]\s+dạ[,.! ]/iu.test(reply)) return false;
    }

    return true;
  });
}

function toTrainingSample(pairs, hour = 14) {
  const date = new Date(2026, 11, 9, hour, 0);
  const history = [];

  for (const [user, assistant] of pairs) {
    history.push({ content: user, role: 'user' });
    history.push({ content: assistant, role: 'assistant' });
  }

  const firstTurn = buildChatTurn([{ content: pairs[0][0], role: 'user' }], getTimeContextAt(date), null, null, 'Duy');

  return JSON.stringify({
    messages: [{ content: firstTurn.systemPrompt, role: 'system' }, ...history],
  });
}

for (const dialogue of examples) {
  lines.push(toTrainingSample(dialogue, baseDate.getHours()));
}

let skipped = 0;

if (evalPath) {
  const evalResults = JSON.parse(readFileSync(evalPath, 'utf8'));

  for (const item of evalResults) {
    if (!item.turns?.length || !item.replies?.length) continue;
    if (!isCleanScenario(item)) {
      skipped += 1;
      continue;
    }
    const pairs = item.turns.map((turn, index) => [turn, item.replies[index]?.reply ?? '']).filter(([, reply]) => reply);

    if (pairs.length === item.turns.length) {
      lines.push(toTrainingSample(pairs, item.ctx?.hour ?? 14));
    }
  }
}

writeFileSync(outPath, `${lines.join('\n')}\n`, 'utf8');
console.log(`Đã xuất ${lines.length} hội thoại sạch vào ${outPath}${evalPath ? ` (bỏ qua ${skipped} ca có cờ lỗi)` : ''}`);

if (mlxDir) {
  mkdirSync(mlxDir, { recursive: true });
  const validCount = Math.max(1, Math.floor(lines.length * 0.1));
  const trainLines = lines.slice(0, lines.length - validCount);
  const validLines = lines.slice(lines.length - validCount);

  writeFileSync(join(mlxDir, 'train.jsonl'), `${trainLines.join('\n')}\n`, 'utf8');
  writeFileSync(join(mlxDir, 'valid.jsonl'), `${validLines.join('\n')}\n`, 'utf8');
  console.log(`Đã chia MLX LoRA: ${trainLines.length} train + ${validLines.length} valid vào ${mlxDir}`);
}
