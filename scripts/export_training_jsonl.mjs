// Xuất hội thoại mẫu chuẩn của Solen sang định dạng JSONL (OpenAI / Unsloth) để tích luỹ dữ liệu train dần.
// Dùng: npx tsx scripts/export_training_jsonl.mjs [--out scripts/solen_train.jsonl] [--from-eval local_eval_latest.json]
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { buildChatTurn } from '../src/services/chat_prompt.ts';
import { getTimeContextAt } from '../src/utils/time_context.ts';
import { isCleanScenario, resolveScenarioContext } from './eval_checks.mjs';

const args = process.argv.slice(2);
const outPath = args.includes('--out') ? args[args.indexOf('--out') + 1] : new URL('./solen_train.jsonl', import.meta.url);
const evalPath = args.includes('--from-eval') ? args[args.indexOf('--from-eval') + 1] : null;
const mlxDir = args.includes('--mlx-dir') ? args[args.indexOf('--mlx-dir') + 1] : null;

const examples = JSON.parse(readFileSync(new URL('../src/data/chat_examples.json', import.meta.url), 'utf8'));
const lines = [];

function toTrainingSample(pairs, ctx = {}) {
  const { date, scores, onboardingProfile, displayName } = resolveScenarioContext({ ctx });
  const history = [];

  for (const [user, assistant] of pairs) {
    history.push({ content: user, role: 'user' });
    history.push({ content: assistant, role: 'assistant' });
  }

  const firstTurn = buildChatTurn(
    [{ content: pairs[0][0], role: 'user' }],
    getTimeContextAt(date),
    scores,
    onboardingProfile,
    displayName,
  );

  return JSON.stringify({
    messages: [{ content: firstTurn.systemPrompt, role: 'system' }, ...history],
  });
}

for (const dialogue of examples) {
  // Không gắn cố định một tên duy nhất cho toàn bộ mẫu train để tránh model tự gọi nhầm tên.
  lines.push(toTrainingSample(dialogue, { displayName: null, hour: 14 }));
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
      lines.push(toTrainingSample(pairs, item.ctx ?? {}));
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
