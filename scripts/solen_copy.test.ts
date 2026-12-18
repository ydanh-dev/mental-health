import assert from 'node:assert/strict';

import screening from '../src/data/screening.json';
import { experiences, reflectionFacts } from '../src/data/screening_copy';
import { reviewContent, todayContent } from '../src/data/today_content';
import { calculateScores } from '../src/hooks/use_scoring';
import { buildSystemPrompt, softenAcknowledgments } from '../src/services/chat_prompt';
import { getTimeContextAt } from '../src/utils/time_context';

const answers: Record<string, string> = {};
for (const { questions } of screening.instruments) {
  for (const { id } of questions) {
    assert.ok(experiences[id], id);
    answers[id] = id.startsWith('who5_') ? 'most_of_time' : 'not_at_all';
  }
}
const scores = calculateScores(answers);
assert.equal(scores.who5_pct, 80);
const prompt = buildSystemPrompt(scores, getTimeContextAt(new Date()));
assert.match(prompt, /phần lớn thời gian cảm thấy vui vẻ/);
assert.doesNotMatch(prompt, /ít cảm thấy vui vẻ/);
assert.equal(softenAcknowledgments('Ừ, bạn cứ kể. Ừm, mình nghe.'), 'Dạ, bạn cứ kể. Dạ, mình nghe.');
assert.equal(softenAcknowledgments('Bạn nói “ừ” à?'), 'Bạn nói “ừ” à?');
for (const value of [0, 48, 50, 68, 72, 100]) {
  assert.doesNotMatch(todayContent.sun(value) + reviewContent.moodLabel(value), /nặng|nhẹ|ánh sáng|hôm nay/i);
}
for (const id in answers) if (id.startsWith('who5_')) answers[id] = 'some_of_time';
answers.phq9_3 = 'more_than_half';
answers.gad7_7 = 'nearly_every_day';
const facts = reflectionFacts(answers).join(' ');
assert.match(facts, /Gần như mỗi ngày, bạn thấy sợ/);
assert.match(facts, /Hơn nửa số ngày, bạn gặp vấn đề về giấc ngủ/);
assert.doesNotMatch(facts, /mất ngủ|ngủ quá nhiều/);
assert.equal(calculateScores({ ...answers, phq9_9: 'several_days' }).isCrisis, true);
console.log('solen_copy ok');
