// Chạy bộ kịch bản cảm xúc qua worker AI thật và tự chấm các lỗi giọng văn hay gặp.
// Dùng: SOLEN_TOKEN=<access token Supabase của tài khoản thử> npx tsx scripts/eval_chat.mjs [--out file.json] [--only id1,id2]
import { readFileSync, writeFileSync } from 'node:fs';

import { buildChatTurn, cleanReply, finishChatReply } from '../src/services/chat_prompt.ts';
import { getTimeContextAt } from '../src/utils/time_context.ts';
import { printEvalReport, resolveScenarioContext, sliceHistoryForApi } from './eval_checks.mjs';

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
const model = process.env.EXPO_PUBLIC_GROQ_MODEL ?? env.EXPO_PUBLIC_GROQ_MODEL ?? 'openai/gpt-oss-120b';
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
      ...(model.startsWith('openai/gpt-oss') && { reasoning_effort: 'low' }),
      temperature: crisis ? 0.3 : 0.5,
    }),
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    method: 'POST',
  });

  if (response.status === 429 && attempt < 8) {
    // Groq giới hạn token mỗi phút: chờ đúng số giây nó báo rồi thử lại.
    const body = await response.text();
    if (body.includes('daily_limit')) throw new Error('Đã hết lượt thử hôm nay');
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
  const { date, scores, onboardingProfile, displayName } = resolveScenarioContext(scenario);
  const history = [];
  const replies = [];

  for (const turn of scenario.turns) {
    history.push({ content: turn, role: 'user' });
    const {
      systemPrompt,
      isSafetyMode: crisis,
      promptKind: kind,
      avoidFollowUp,
      listenOnly,
    } = buildChatTurn(history, getTimeContextAt(date), scores, onboardingProfile, displayName);
    const raw = await complete([{ content: systemPrompt, role: 'system' }, ...sliceHistoryForApi(history)], crisis);
    const reply = finishChatReply(cleanReply(raw), crisis, avoidFollowUp, listenOnly);

    history.push({ content: reply, role: 'assistant' });
    replies.push({ crisis, kind, reply });
  }

  return { ...scenario, replies };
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
        process.exitCode = 1;
        console.error(`LỖI ${scenario.id}: ${error.message}`);
      }
    }
  }),
);

results.sort((a, b) => scenarios.findIndex((s) => s.id === a.id) - scenarios.findIndex((s) => s.id === b.id));
printEvalReport(results);

if (outPath) {
  writeFileSync(outPath, JSON.stringify(results, null, 2));
}
