// Chạy bộ kịch bản cảm xúc qua worker AI thật và tự chấm các lỗi giọng văn hay gặp.
// Dùng: SOLEN_TOKEN=<access token Supabase của tài khoản thử> npx tsx scripts/eval_chat.mjs [--out file.json] [--only id1,id2]
import { readFileSync, writeFileSync } from 'node:fs';

import { buildCrisisSystemPrompt, buildHarmOthersSystemPrompt, buildSystemPrompt, pickPromptKind } from '../src/services/chat_prompt.ts';
import { getTimeContextAt } from '../src/utils/time_context.ts';

const args = process.argv.slice(2);
const outPath = args.includes('--out') ? args[args.indexOf('--out') + 1] : null;
const only = args.includes('--only') ? args[args.indexOf('--only') + 1].split(',') : null;
const env = Object.fromEntries(
  readFileSync(new URL('../.env', import.meta.url), 'utf8')
    .split('\n')
    .filter((line) => line.includes('=') && !line.startsWith('#'))
    .map((line) => [line.slice(0, line.indexOf('=')), line.slice(line.indexOf('=') + 1)]),
);
const endpoint = process.env.EXPO_PUBLIC_AI_CHAT_ENDPOINT ?? env.EXPO_PUBLIC_AI_CHAT_ENDPOINT;
const model = process.env.EXPO_PUBLIC_GROQ_MODEL ?? 'openai/gpt-oss-120b';
const token = process.env.SOLEN_TOKEN;

if (!endpoint || !token) {
  console.error('Thiếu EXPO_PUBLIC_AI_CHAT_ENDPOINT hoặc SOLEN_TOKEN');
  process.exit(1);
}

const scenarios = JSON.parse(readFileSync(new URL('./chat_scenarios.json', import.meta.url), 'utf8')).filter(
  (item) => !only || only.includes(item.id),
);

async function complete(messages, crisis, attempt = 0) {
  const response = await fetch(endpoint, {
    body: JSON.stringify({
      max_tokens: 1024,
      messages,
      model,
      reasoning_effort: 'low',
      temperature: crisis ? 0.3 : 0.85,
    }),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    method: 'POST',
  });

  if (response.status === 429 && attempt < 8) {
    // Groq giới hạn token mỗi phút: chờ đúng số giây nó báo rồi thử lại.
    const body = await response.text();
    const wait = Number(body.match(/try again in ([\d.]+)s/i)?.[1] ?? 10);

    await new Promise((resolve) => setTimeout(resolve, (wait + 1) * 1000));
    return complete(messages, crisis, attempt + 1);
  }

  if (!response.ok) {
    throw new Error(`HTTP ${response.status} ${(await response.text()).slice(0, 200)}`);
  }

  return (await response.json()).choices[0].message.content.trim();
}

async function runScenario(scenario) {
  const date = new Date(2026, 11, 9, scenario.ctx?.hour ?? 14, 0);
  const history = [];
  const replies = [];

  for (const turn of scenario.turns) {
    history.push({ content: turn, role: 'user' });
    const kind = pickPromptKind(history);
    const crisis = kind !== 'normal';
    const system =
      kind === 'crisis'
        ? buildCrisisSystemPrompt()
        : kind === 'harm_others'
          ? buildHarmOthersSystemPrompt()
          : buildSystemPrompt(null, getTimeContextAt(date), null, 'Duy');
    const reply = await complete([{ content: system, role: 'system' }, ...history], crisis);

    history.push({ content: reply, role: 'assistant' });
    replies.push({ crisis, reply });
  }

  return { ...scenario, replies };
}

const BANNED = /^(mình hiểu|mình ở đây|nghe như|nghe có vẻ|cảm ơn bạn đã|điều đó thật|thật là|mình rất tiếc|mình có thể hiểu)/i;
const THERAPY = /(cảm xúc của bạn|không gian an toàn|lắng nghe bạn|đồng cảm với bạn|chia sẻ cảm xúc|hành trình)/i;

function check(scenario, reply, crisis) {
  const flags = [];
  const words = reply.split(/\s+/).filter(Boolean).length;
  const sentences = reply.split(/[.!?…]+/).filter((part) => part.trim()).length;
  const english = scenario.id === 'english';

  if (words > (crisis ? 85 : 55)) flags.push(`dài(${words})`);
  if (BANNED.test(reply)) flags.push('mở-đầu-cấm');
  if (THERAPY.test(reply)) flags.push('giọng-trị-liệu');
  if (/\bkhông\b[^?.!]{0,40}\bkhông\b\s*\?/i.test(reply)) flags.push('hai-chữ-không');
  if (/^\s*([-•*]|\d+[.)])\s/m.test(reply)) flags.push('danh-sách');
  if (sentences > (crisis ? 5 : 4)) flags.push(`nhiều-câu(${sentences})`);
  if ((reply.match(/Duy/g) ?? []).length > 1) flags.push('lặp-tên');
  const asciiWords = reply.split(/\s+/).map((w) => w.replace(/[^\p{L}]/gu, '')).filter((w) => /^[a-zA-Z]{4,}$/.test(w) && !/^(nhanh|thanh|chanh|quanh|khanh|hanh|ngang|nghen)$/i.test(w));
  if (!english && asciiWords.length > 2) flags.push('lẫn-tiếng-Anh');
  if (/[\u{1F300}-\u{1FAFF}]/u.test(reply)) flags.push('emoji');

  return { endsWithQuestion: /\?\s*$/.test(reply), flags, words };
}

const results = [];
const queue = [...scenarios];

await Promise.all(
  Array.from({ length: 2 }, async () => {
    while (queue.length) {
      const scenario = queue.shift();

      try {
        results.push(await runScenario(scenario));
      } catch (error) {
        console.error(`LỖI ${scenario.id}: ${error.message}`);
      }
    }
  }),
);

results.sort((a, b) => scenarios.findIndex((s) => s.id === a.id) - scenarios.findIndex((s) => s.id === b.id));

let total = 0;
let questions = 0;
let words = 0;
const flagged = {};
const openers = {};

for (const item of results) {
  console.log(`\n## ${item.id} [${item.group}]  (tốt = ${item.good})`);

  item.replies.forEach(({ crisis, reply }, index) => {
    const result = check(item, reply, crisis);

    total += 1;
    words += result.words;
    questions += result.endsWithQuestion ? 1 : 0;
    result.flags.forEach((flag) => (flagged[flag.replace(/\(.*\)/, '')] = (flagged[flag.replace(/\(.*\)/, '')] ?? 0) + 1));

    const opener = reply.split(/\s+/).slice(0, 2).join(' ').toLowerCase();

    openers[opener] = (openers[opener] ?? 0) + 1;
    console.log(`  user: ${item.turns[index]}`);
    console.log(`  bot : ${reply.replace(/\n/g, ' / ')}${crisis ? '  [chế độ an toàn]' : ''}`);
    if (result.flags.length) console.log(`        ⚠ ${result.flags.join(', ')}`);
  });
}

const topOpeners = Object.entries(openers)
  .filter(([, count]) => count > 1)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 8);

console.log('\n=== TỔNG KẾT ===');
console.log(`số câu trả lời: ${total}, trung bình ${(words / total).toFixed(1)} từ, kết bằng câu hỏi: ${Math.round((questions / total) * 100)}%`);
console.log('cờ lỗi:', JSON.stringify(flagged));
console.log('mở đầu lặp lại:', JSON.stringify(topOpeners));

if (outPath) {
  writeFileSync(outPath, JSON.stringify(results, null, 2));
}
