// Chạy bộ kịch bản cảm xúc trực tiếp qua LM Studio local (không chạm eval_chat.mjs).
// Dùng: npx tsx scripts/eval_local.mjs [--model solen-gemma3-12b-mlx] [--only id1,id2] [--out local_eval.json]
import { readFileSync, writeFileSync } from 'node:fs';

import { buildChatTurn, cleanReply, finishChatReply } from '../src/services/chat_prompt.ts';
import { getTimeContextAt } from '../src/utils/time_context.ts';
import { printEvalReport, resolveScenarioContext, sliceHistoryForApi } from './eval_checks.mjs';

const args = process.argv.slice(2);
const getArg = (flag) => (args.includes(flag) ? args[args.indexOf(flag) + 1] : null);
const outPath = getArg('--out');
const only = getArg('--only')?.split(',') ?? null;
const endpoint = process.env.LOCAL_AI_ENDPOINT ?? 'http://127.0.0.1:1234/v1/chat/completions';
const model = getArg('--model') ?? process.env.LOCAL_AI_MODEL ?? 'solen-gemma3-12b-mlx';

const scenarios = JSON.parse(readFileSync(new URL('./chat_scenarios.json', import.meta.url), 'utf8')).filter(
  (item) => !only || only.includes(item.id),
);

async function complete(messages, crisis) {
  const response = await fetch(endpoint, {
    body: JSON.stringify({
      max_tokens: 1024,
      messages,
      model,
      stop: ['<end_of_turn>'],
      temperature: crisis ? 0.3 : 0.5,
    }),
    headers: { 'Content-Type': 'application/json' },
    method: 'POST',
  });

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

// Chạy tuần tự để tránh LM Studio quá tải RAM (16GB) khi predict song song.
for (const scenario of scenarios) {
  try {
    results.push(await runScenario(scenario));
  } catch (error) {
    process.exitCode = 1;
    console.error(`LỖI ${scenario.id}: ${error.message}`);
  }
}

printEvalReport(results);

if (outPath) {
  writeFileSync(outPath, JSON.stringify(results, null, 2));
}
