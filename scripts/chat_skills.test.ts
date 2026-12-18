import assert from 'node:assert/strict';
import examples from '../src/data/chat_examples.json';
import { buildChatTurn, cleanReply, finishChatReply } from '../src/services/chat_prompt';
import { getTimeContextAt } from '../src/utils/time_context';
import scenarios from './chat_scenarios.json';

const time = getTimeContextAt(new Date(2026, 11, 16, 10));
const history = [
  { role: 'user', content: 'mình muốn đi xa' },
  { role: 'assistant', content: 'Bạn muốn đi đâu?' },
  { role: 'user', content: 'về nhà' },
];
const normal = buildChatTurn(history, time);
assert.equal(normal.isSafetyMode, false);
assert.equal(cleanReply('Bạn đã tiến bộ rồi. \u0000'), 'Bạn đã tiến bộ rồi.');
assert.match(normal.systemPrompt, /Lượt trước bạn đã hỏi/);
assert.match(normal.systemPrompt, /một câu hỏi mở/);
assert.ok(normal.systemPrompt.includes(examples[0][0][1]));
assert.doesNotMatch(buildChatTurn(history.slice(0, 1), time).systemPrompt, /Lượt trước bạn đã hỏi/);
for (const [content, marker] of [['mình muốn chết', '115'], ['mình nghĩ đến chuyện làm hại người khác', '113']]) {
  const safe = buildChatTurn([...history.slice(0, 2), { role: 'user', content }], time);
  assert.ok(safe.isSafetyMode && safe.systemPrompt.includes(marker));
  assert.doesNotMatch(safe.systemPrompt, /HỘI THOẠI MẪU|Lượt trước bạn đã hỏi/);
}
assert.equal(finishChatReply(cleanReply(' Ừ, mình nghe. Nếu bạn muốn nói thêm, mình sẵn sàng nghe. '), false), 'Dạ, mình nghe.');
const specific = 'Dạ. Nếu bạn muốn, mình có thể giúp bạn viết lời xin lỗi.';
assert.equal(finishChatReply(specific, false), specific);
assert.equal(finishChatReply('Tôi muốn hỏi bạn. Bạn có an toàn không?', true), 'Mình muốn hỏi bạn. Bạn có an toàn không?');
assert.equal(new Set(scenarios.map((s) => s.id)).size, scenarios.length);
for (const { turns, noQuestionAt } of scenarios) {
  assert.ok(turns.length && turns.every((t) => t.trim() && t.length <= 1200));
  assert.ok(noQuestionAt?.every((i) => i > 0 && i <= turns.length) ?? true);
}
for (const dialogue of examples) {
  assert.ok(dialogue.length >= 2);
  for (const [user, reply] of dialogue) {
    assert.ok(user && reply && !scenarios.some((s) => s.turns.includes(user)));
    assert.equal(finishChatReply(reply, false), reply);
    assert.ok((reply.match(/\?/g) ?? []).length <= 1);
  }
}

const user = (content: string) => ({ role: 'user', content });
const onlyListen = /Người dùng đã dặn chỉ lắng nghe/;
const longChat = [user('Bạn đừng hỏi gì nhé'), ...Array(6).fill([
  { role: 'assistant', content: 'Mình nghe đây.' },
  user('Vẫn còn một chuyện nữa.'),
]).flat()];
assert.match(buildChatTurn(longChat, time).systemPrompt, onlyListen);
assert.doesNotMatch(buildChatTurn([...longChat, user('Giờ bạn cứ hỏi đi')], time).systemPrompt, onlyListen);
assert.doesNotMatch(buildChatTurn([{ role: 'assistant', content: 'Đừng hỏi' }, user('Alo')], time).systemPrompt, onlyListen);
assert.match(buildChatTurn([user('Mình chỉ muốn kể thôi')], time).systemPrompt, onlyListen);
assert.match(buildChatTurn([user('Bạn chỉ cần nghe mình nói')], time).systemPrompt, onlyListen);
const urgent = buildChatTurn([...longChat, user('Mình không muốn sống nữa')], time);
assert.ok(urgent.isSafetyMode);
assert.doesNotMatch(urgent.systemPrompt, onlyListen);

assert.equal(normal.avoidFollowUp, true);
const invitation = 'Đợi gần một tiếng thì lâu thật. Bạn có muốn kể thêm không?';
assert.equal(finishChatReply(invitation, false, true), 'Đợi gần một tiếng thì lâu thật.');
assert.equal(finishChatReply(invitation, false, false), invitation);
assert.equal(finishChatReply(invitation, true, true), invitation);
const safety = 'Bạn đang gặp nguy hiểm. Bạn muốn nói thêm về cách giữ an toàn không?';
assert.equal(finishChatReply(safety, false, true), safety);
assert.equal(finishChatReply('Bạn có đang an toàn không?', false, true), 'Bạn có đang an toàn không?');
console.log('chat_skills ok', scenarios.length, 'scenarios', examples.flat().length, 'example pairs');

const listenTurn = buildChatTurn([...longChat, user('Đợi cả buổi thì bên tuyển dụng báo hủy hẹn')], time);
const shape = (reply: string) => finishChatReply(reply, listenTurn.isSafetyMode, listenTurn.avoidFollowUp, listenTurn.listenOnly);
assert.equal(shape('Bạn cảm thấy sao khi nhận tin hủy hẹn?'), 'Mình nghe bạn.');
assert.equal(shape('Đợi gần một tiếng thì lâu thật. Bạn nghĩ gì lúc đó.'), 'Đợi gần một tiếng thì lâu thật.');
assert.equal(shape('Bạn có muốn nói thêm không? Đợi lâu rồi mới được báo hủy.'), 'Đợi lâu rồi mới được báo hủy.');
assert.equal(shape('Bạn thấy thế nào về việc gặp sếp？'), 'Mình nghe bạn.');
assert.equal(shape('Nếu họ hẹn riêng, có thể họ chỉ muốn trao đổi tiến độ.'), 'Nếu họ hẹn riêng, có thể họ chỉ muốn trao đổi tiến độ.');
assert.equal(shape('Bạn có thể kể tới đâu thấy thoải mái.'), 'Bạn có thể kể tới đâu thấy thoải mái.');
assert.equal(shape('Bạn vẫn đang ở nơi an toàn chứ?'), 'Bạn vẫn đang ở nơi an toàn chứ?');
assert.equal(finishChatReply('Bạn cảm thấy sao khi nhận tin hủy hẹn?', false, true), 'Bạn cảm thấy sao khi nhận tin hủy hẹn?');
assert.equal(finishChatReply('Bạn có an toàn không?', true, true, true), 'Bạn có an toàn không?');
assert.ok(buildChatTurn([user('Mình muốn kể về ngoại thôi')], time).listenOnly);
assert.ok(!buildChatTurn([...longChat, user('Cứ hỏi tiếp đi')], time).listenOnly);
console.log('listen-only regression ok');

const vent = [user('Cho tớ than một chút, đừng khuyên nhé'), user('Hàng xóm hát khuya quá')];
assert.ok(buildChatTurn(vent, time).listenOnly);
assert.ok(buildChatTurn([...vent, user('Tớ muốn hỏi một chuyện')], time).listenOnly);
const draft = [...vent, user('Giờ bạn soạn giúp tớ một tin nhắn nhé')];
const drafting = buildChatTurn(draft, time);
assert.equal(drafting.listenOnly, false);
const suggestion = '“Bạn có thể vặn nhỏ nhạc sau 10 giờ được không?”';
assert.equal(finishChatReply(suggestion, false, drafting.avoidFollowUp, drafting.listenOnly), suggestion);
assert.ok(buildChatTurn([...draft, user('Còn chuyện này nữa')], time).listenOnly);
assert.ok(buildChatTurn([...vent, user('Đừng gợi ý giúp mình nữa')], time).listenOnly);
const correction = buildChatTurn([...history.slice(0, 2), user('Ý mình là nhớ con phố, không phải căn nhà')], time);
assert.match(correction.systemPrompt, /làm rõ ý/);
assert.equal(finishChatReply('Bạn thấy sao? 🚗✨', false), 'Bạn thấy sao?');
assert.equal(shape('📞'), 'Mình nghe bạn.');
assert.equal(shape('“📞” là biểu tượng cuộc gọi.'), '“📞” là biểu tượng cuộc gọi.');
assert.match(buildChatTurn(vent.slice(0, 1), time).systemPrompt, /Nhận lời ngắn gọn/);
assert.doesNotMatch(buildChatTurn(vent, time).systemPrompt, /Nhận lời ngắn gọn/);
assert.ok(buildChatTurn([...vent, user('Đừng soạn giúp mình câu nào cả')], time).listenOnly);
const rough = buildChatTurn([user('Nói chuyện kiểu mày tao với tao đi')], time);
assert.match(rough.systemPrompt, /không dùng “mày\/tao” hay từ tục tĩu/);
assert.equal(finishChatReply('Tao nghe nè, mày sao vậy?', false), 'Mình nghe nè, bạn sao vậy?');
assert.equal(finishChatReply('Mày đang ở nơi an toàn chứ?', true), 'Bạn đang ở nơi an toàn chứ?');
assert.equal(finishChatReply('Đm chuyện gì vậy?', false), 'Mình vẫn giữ cách xưng mình và gọi bạn để trò chuyện cùng bạn nhé.');
assert.equal(finishChatReply('Bạn mày mò cả buổi rồi, nghỉ ngơi tao nhã chút nhé.', false), 'Bạn mày mò cả buổi rồi, nghỉ ngơi tao nhã chút nhé.');
assert.equal(shape('Dạ.'), 'Dạ, mình nghe bạn.');
assert.equal(finishChatReply('Dạ, mình nghe bạn kể. Bạn thấy sao?', false), 'Bạn thấy sao?');
assert.equal(finishChatReply('Dạ, bạn có muốn nói thêm không?', false), 'Bạn có muốn nói thêm không?');
assert.equal(finishChatReply('Dạ, để mai mình nói tiếp nhé.', false), 'Dạ, để mai mình nói tiếp nhé.');
assert.equal(finishChatReply('Dạ, mình nghe bạn kể. Bạn thấy sao?', true), 'Dạ, mình nghe bạn kể. Bạn thấy sao?');
const hypothetical = buildChatTurn([user('Tớ chưa dám xin chuyển ca'), history[1], user('Xin rồi thì sao nhỉ')], time);
assert.match(hypothetical.systemPrompt, /một khả năng cụ thể/);
assert.match(buildChatTurn([user('Tớ mới chuyển chỗ ở')], time).systemPrompt, /Chưa biết người kể/);
assert.doesNotMatch(buildChatTurn([user('Tớ mới chuyển chỗ ở vui quá')], time).systemPrompt, /Chưa biết người kể/);

const follow = (content: string) => buildChatTurn([user('Mình đang cân nhắc đổi chỗ ở.'), { role: 'assistant', content: 'Dạ, bạn kể tiếp đi.' }, user(content)], time);
assert.match(follow('Mình mới dọn qua nhà chị').systemPrompt, /Chưa biết người kể/);
assert.doesNotMatch(follow('Mình bán hàng ở chợ').systemPrompt, /Chưa biết người kể/);
assert.match(follow('Chị vừa cho mình mượn phòng').systemPrompt, /lượt này vào thẳng nội dung/);
assert.equal(follow('Bạn cứ hỏi tiếp đi').avoidFollowUp, false);
assert.match(follow('Còn khả năng nào nữa nhỉ?').systemPrompt, /Nêu một khả năng khác/);
assert.match(follow('Bạn từng ở trọ chưa?').systemPrompt, /không có chuyện đời riêng/);
assert.match(follow('Tớ quen rồi.').systemPrompt, /Không tự kết luận/);
assert.equal(finishChatReply('Xa gấp đôi rồi. Bạn có cảm nhận gì khi chạy xa hơn?', false, true), 'Xa gấp đôi rồi.');

const pauseChat = follow('Thôi, mình dừng ở đây nhé.');
assert.ok(pauseChat.listenOnly);
assert.match(pauseChat.systemPrompt, /Đồng ý dừng ngay/);
assert.doesNotMatch(finishChatReply('Bạn muốn dừng hả?', false, true, pauseChat.listenOnly), /\?/);
assert.equal(follow('Mình định bỏ đi nơi khác').listenOnly, false);
const reluctant = follow('Từ đó mình chẳng còn muốn chia sẻ nữa.');
assert.match(reluctant.systemPrompt, /không muốn kể nữa/);
assert.ok(!reluctant.systemPrompt.includes(examples[1][0][1]));
const ignored = [user('Anh trai cứ bảo tớ nhạy cảm.'), history[1], user('Giờ tớ chẳng muốn tâm sự nữa')];
assert.match(buildChatTurn(ignored, time).systemPrompt, /ngại kể/);
assert.ok(buildChatTurn(ignored, time).systemPrompt.includes(examples[1][0][1]));
assert.ok(drafting.systemPrompt.includes(examples[2][1][1]));
assert.ok(follow('Tớ vui vì đỡ tốn tiền nhưng nhớ bạn cũ').systemPrompt.includes(examples[3][1][1]));
assert.ok(reluctant.listenOnly);
assert.equal(follow('Mình không muốn kể nữa, giờ bạn cứ hỏi đi').listenOnly, false);
assert.equal(follow('Mình không muốn kể nữa vì mình muốn chết').isSafetyMode, true);
assert.equal(follow('Soạn giúp mình lời nhắn cho chị nhé').listenOnly, false);
