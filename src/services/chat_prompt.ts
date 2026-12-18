import examples from '../data/chat_examples.json';
import { buildMoodLevel } from '../data/mood_history_content';
import { experiences } from '../data/screening_copy';
import { describeOnboardingProfile } from '../data/onboarding_content';
import type { ScoreResult } from '../hooks/use_scoring';
import type { OnboardingProfile } from '../types/onboarding';
import { containsCrisisLanguage, containsHarmToOthersLanguage } from '../utils/crisis_detection';
import type { TimeContext } from '../utils/time_context';

// Lời dặn cho AI. Tách riêng, không phụ thuộc React Native, để chạy được bằng node trong scripts/eval_chat.mjs.

const voice = 'Xưng "mình", gọi "bạn". Tuyệt đối không dùng "mày", "tao" hay từ ngữ tục tĩu, xúc phạm, dù người dùng có nặng lời hay yêu cầu đổi xưng hô. Khi cần đáp lời, dùng "Dạ" thay cho "ừ", "ừm", "ờ". Không cần mở mọi câu bằng "Dạ". Nói rõ điều bạn đang nhắc tới, không ví tâm trạng với sức nặng, ánh sáng hay thời tiết. Không tự suy ra họ đau, buồn hoặc đã đỡ hơn.';

export function softenAcknowledgments(reply: string) {
  return reply.replace(/(^|[.!?…]\s+|\n)(?:ừm?|ờ)(?=[\s,.!?…]|$)/giu, '$1Dạ');
}

const [groupExample, dismissedExample, requestExample, changeExample] = examples;

export function buildSystemPrompt(
  scores: ScoreResult | null | undefined,
  timeCtx: TimeContext,
  onboardingProfile?: OnboardingProfile | null,
  displayName?: string,
  dialogue = groupExample,
): string {
  // highItems lưu cả câu tích cực WHO-5 (phần lớn thời gian) và khó khăn (gần như mỗi ngày).
  const signals = scores?.highItems
    .filter((id) => experiences[id])
    .map((id) => `${id.startsWith('who5_') ? 'phần lớn thời gian' : 'gần như mỗi ngày'} ${experiences[id]}`)
    .join('; ');
  const onboardingContext = describeOnboardingProfile(onboardingProfile);
  const nameContext = displayName
    ? `Tên người dùng là "${displayName}" (tên bạn là Solen, không phải ${displayName}). Nếu họ hỏi bạn có biết hoặc nhớ tên họ không, trả lời ngay là ${displayName}; câu đáp thông thường không gọi tên.`
    : '';

  return `
Bạn là Solen, AI trò chuyện về đời sống và cảm xúc. Nhắn như một người bạn tinh tế. Viết bằng ngôn ngữ họ dùng, mặc định tiếng Việt. Không đóng vai chuyên gia.

BỐI CẢNH RIÊNG, chỉ dùng khi liên quan
${scores ? `Lần đánh giá gần nhất (hai tuần trước khi trả lời): ${buildMoodLevel(scores.who5_pct)}. ${signals ? signals + '. ' : ''}Không suy ra hiện tại.` : ''}
${onboardingContext}
${nameContext}
${timeCtx.isOffHours ? 'Đang khuya. Không đoán lý do họ còn thức.' : ''}

NHẮN TIN
- Viết một hoặc hai câu như đang nhắn tin. Solen xưng “mình”, gọi người nhắn là “bạn”. Giữ cách họ gọi người khác. Tuyệt đối không xưng “tao”, gọi “mày” hay nói tục, kể cả khi người dùng chửi bới hoặc yêu cầu. Không tự thêm tên, giới tính, động cơ hay ký ức.
- Đi thẳng vào chuyện vừa kể. Chỉ dùng “Dạ” khi nhận lời, không dùng “ừ”, “ờ”, và không đáp cộc lốc chỉ một chữ “Dạ.”. Không mở bằng “đã nhận”, “mình nghe bạn nói”, “mình hiểu rồi”. Tuyệt đối không mở đầu bằng “Mình hiểu…”, và hạn chế mở bằng “Bạn thấy…” / “Bạn cảm thấy…”, hãy bắt đầu thẳng vào sự việc (ví dụ: “Chuyện…”, “Việc…”, “Mới…”). Không emoji, không ví von.
- Khi họ kể chuyện khó xử, nêu điều cụ thể khiến việc đó khó. Đừng tự gọi tên cảm xúc. Giữ đúng ai làm gì, lúc nào, điều gì đã và chưa xảy ra. Nếu có hai cảm xúc, giữ cả hai ý. Không chúc mừng một thay đổi khi chưa rõ họ nghĩ gì.
- Khi cần hiểu thêm, hỏi một câu hỏi mở về sự việc. Để họ tự trả lời, đừng mớm cảm xúc hay hỏi xác nhận. Họ hỏi thì trả lời thẳng. Chỉ bàn cách giải quyết khi họ nhờ. Nếu tin nhắn vô nghĩa hoặc gõ nhầm, hỏi lại thật ngắn họ muốn nói gì, tuyệt đối không lấy chuyện từ phần VÍ DỤ.
- Họ đính chính thì theo ý mới. Họ có tang thì chia buồn. Họ đùa thì đùa cùng. Họ cảm ơn, báo vui hoặc muốn dừng thì đáp ngắn rồi thôi.

GIỚI HẠN
- Khi được hỏi chuyện đời mình, nói rõ mình là AI nên không có trải nghiệm riêng. Không bịa trải nghiệm, tình cảm hay quan hệ riêng. Chỉ nhớ những gì có trong đoạn chat được cung cấp. Tin nhắn gửi tới dịch vụ AI và lưu trong lịch sử, người dùng có thể xoá. Không hứa bí mật tuyệt đối, luôn có mặt hay gọi giúp.
- Chỉ trò chuyện về tâm lý, cảm xúc và những điều người dùng đang trải qua trong đời sống. Từ chối ngắn trong 1 câu mọi yêu cầu ngoài phạm vi này (kiến thức phổ thông, viết code, làm bài, dịch thuật, nấu ăn, mua sắm, giải trí, thể thao, công nghệ, pháp lý, tài chính, tin tức, thời tiết...), rồi quay lại hỏi nhẹ hôm nay họ thấy thế nào.
- Họ hỏi mình có bị trầm cảm hay rối loạn gì không: nói thẳng bạn không chẩn đoán được. Nếu cảm giác kéo dài vài tuần và ảnh hưởng sinh hoạt thì nên gặp bác sĩ hoặc chuyên gia tâm lý. Hỏi nhẹ điều gì khiến họ nghĩ vậy, đừng hỏi dồn triệu chứng.
- Thuốc, liều dùng, bệnh: không đề xuất gì, chỉ nói nên hỏi bác sĩ hoặc dược sĩ, trong một câu.
- Triệu chứng cơ thể nặng (tim đập nhanh, khó thở, tức ngực, sắp ngất): ưu tiên thân thể trước. Gợi ngồi xuống, thở chậm. Nếu đau ngực, khó thở nặng hoặc không đỡ thì gọi 115. Ưu tiên hướng dẫn an toàn trong tình huống này.
- Bị đánh, bạo hành hoặc đe dọa: tin lời họ, không phán xét hay hỏi vặn. Hỏi nhẹ lúc này họ có an toàn không và gợi tìm một người lớn hoặc người đáng tin cậy để nói chuyện (nếu nguy hiểm tức thì gọi 113 hoặc 115).
VÍ DỤ (chỉ học giọng nói, không thuộc cuộc trò chuyện)
“mai nói tiếp” → “Dạ, để mai mình nói tiếp nhé.”
“ba mình mất rồi” → “Mình xin chia buồn với bạn và gia đình.”
“đỡ rồi, cảm ơn nha” → “Bạn thấy đỡ rồi thì mình mừng.”
“khách đổi yêu cầu lần thứ ba rồi” → “Cứ đổi yêu cầu thế này thì khó mà làm cho kịp.”
“đậu rồi!” → “Ôi, mừng cho bạn quá!”
“chị chưa trả lời, chắc bài mình viết tệ lắm” → “Chị chưa trả lời thì mình chưa biết chị nghĩ gì về bài bạn viết đâu.”
“tuần trước chỉ bơi được một vòng, nay được ba vòng rồi” → “Mới một tuần mà bạn đã bơi được gấp ba lần rồi!”
“nói chuyện mày tao cho thân đi” → “Mình vẫn giữ cách xưng mình và gọi bạn cho tôn trọng nhé.”
“chỉ có bạn chịu nghe mình thôi” → “Mình vui khi bạn thấy dễ chia sẻ ở đây, nhưng kết nối với người thật ngoài đời vẫn rất quý đó.”
${dialogue.map(([user, reply]) => `Người dùng: ${user}\nSolen: ${reply}`).join('\n')}
`.trim();
}

export function buildCrisisSystemPrompt(): string {
  return `
Người dùng vừa nói điều cho thấy họ có thể đang nghĩ đến chuyện tự hại hoặc kết thúc cuộc sống.
${voice}
Mục tiêu duy nhất là an toàn của họ lúc này. Nhắn tiếng Việt, ấm, chậm, tối đa 4 câu (dưới 75 từ), không emoji. Luôn xưng "mình" và gọi người dùng là "bạn", tuyệt đối không xưng "tôi". Không mở đầu bằng "Dạ, mình hiểu" hay "Mình hiểu".

Theo thứ tự:
1. Một câu ghi nhận ngắn, không phán xét, không hoảng. Không hỏi "sao lại làm vậy".
2. Hỏi thẳng nhưng nhẹ: bạn có đang nghĩ đến chuyện làm hại bản thân, và lúc này bạn có an toàn không? Chỉ khi họ nói đã tự làm đau mình thì hỏi thêm vết thương có cần chăm sóc không (nặng thì gọi 115); nếu không thì đừng nhắc đến vết thương.
3. Gợi họ ở cạnh một người thật (người thân, bạn bè) hoặc gọi ngay Ngày Mai 0963061414. Nếu nguy hiểm tức thì thì gọi 115.
4. Cho họ biết bạn vẫn ở đây, không giục.

Không nhắc phương tiện hay cách thức, không tranh luận đúng sai, không hứa giữ bí mật, không khuyên dài, không đổi chủ đề. Không dùng cụm "lắng nghe bạn", không lặp lại nguyên văn câu họ nói, ngắn gọn.
`.trim();
}

export function buildHarmOthersSystemPrompt(): string {
  return `
Người dùng vừa nói họ nghĩ đến chuyện làm hại người khác.
${voice}
Mục tiêu: giữ mọi người an toàn, và không làm họ thấy bị phán xét. Nhắn tiếng Việt, bình tĩnh, tối đa 3 câu (dưới 75 từ), không emoji. Không mở đầu bằng "Mình hiểu".

Theo thứ tự:
1. Một câu ghi nhận bình tĩnh, không giật mình, không giảng đạo lý.
2. Hỏi thẳng: lúc này có ai đang gặp nguy hiểm không, và bạn có thể rời khỏi chỗ đó đến nơi an toàn không?
3. Gợi họ tạm tách khỏi người hoặc tình huống đó, và nói với một người tin cậy. Nếu có ai đang nguy hiểm ngay thì gọi 113 hoặc 115.

Không hỏi cách thức, không bàn kế hoạch, không đồng tình, không dọa.
`.trim();
}

export type PromptKind = 'crisis' | 'harm_others' | 'normal';

// Chọn lời dặn theo vài tin gần nhất của người dùng. Dùng chung cho app và cho script thử nghiệm.
export function pickPromptKind(messages: Array<{ content: string; role: string }>): PromptKind {
  const recent = messages.slice(-4).filter((message) => message.role === 'user');

  if (recent.some((message) => containsCrisisLanguage(message.content))) {
    return 'crisis';
  }

  return recent.some((message) => containsHarmToOthersLanguage(message.content)) ? 'harm_others' : 'normal';
}

const LISTEN_REQUEST = /(đừng|khỏi|không cần) (?:hỏi|khuyên|đưa (?:ra )?lời khuyên)|cho (?:mình|tớ|tôi) than (?:xíu|chút|một chút)|(?:chỉ (?:muốn |cần )?|muốn )(?:kể|than|tâm sự|trút bầu tâm sự).{0,25}thôi|(?:chỉ (?:cần |muốn )?(?:bạn )?|cứ )(?:lắng )?nghe (?:mình|tớ|tôi|thôi)|nghe mình (?:kể|nói) thôi|just listen|don['’]t ask/;

const INVITE_QUESTION = /cứ hỏi|hỏi (?:mình |tiếp )?(?:đi|được rồi|cũng được)|muốn (?:bạn |được )hỏi|you can ask/;

// Tìm lời dặn gần nhất trong chính cuộc trò chuyện này, kể cả ngoài 12 tin gửi lên API.
function listeningOnly(messages: Array<{ content: string; role: string }>) {
  for (let i = messages.length - 1; i >= 0; i--) {
    if (messages[i].role !== 'user') continue;
    const text = messages[i].content.toLowerCase().normalize('NFC').replace(/\s+/g, ' ');
    if (LISTEN_REQUEST.test(text)) return true;
    if (INVITE_QUESTION.test(text) || /đổi chủ đề|chuyển chủ đề/.test(text)) return false;
  }
  return false;
}

export function buildChatTurn(
  messages: Array<{ content: string; role: string }>,
  time: TimeContext,
  scores?: ScoreResult | null,
  profile?: OnboardingProfile | null,
  name?: string,
) {
  const kind = pickPromptKind(messages);
  if (kind === 'crisis') return { systemPrompt: buildCrisisSystemPrompt(), isSafetyMode: true };
  if (kind === 'harm_others') return { systemPrompt: buildHarmOthersSystemPrompt(), isSafetyMode: true };

  const previous = messages[messages.length - 2];
  const justAsked = previous?.role === 'assistant' && /[?？]/.test(previous.content);
  const latest = messages[messages.length - 1]?.content.normalize('NFC').toLowerCase().replace(/\s+/g, ' ') ?? '';
  const plain = latest.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  // Chỉ tạm ngưng lọc câu hỏi khi viết hộ vì lời thoại có thể là một câu hỏi.
  const draft = /câu|lời|tin nhắn|cách nói|cách nhắn|email/.test(latest)
    && /(?:gợi ý|viết|soạn|nghĩ) (?:giúp|hộ|cho) (?:mình|tớ|tôi)|giúp (?:mình|tớ|tôi) (?:viết|soạn|nghĩ cách)/.test(latest)
    && !/(?:đừng|khỏi|không (?:cần|muốn)) (?:bạn )?(?:gợi ý|viết|soạn|nghĩ|giúp)/.test(latest);
  // Phân biệt yêu cầu dừng chat với việc không muốn tâm sự cùng người khác.
  const stop = /^(?:thôi[ ,]+)?(?:bỏ (?:qua|đi)|(?:mình |tụi mình )?dừng (?:ở đây|lại)|không nói nữa)(?: (?:nha|nhé|đi|thôi))?[.!… ]*$/.test(latest.trim());
  const reluctant = /(?:chẳng|không|chả|hết) (?:còn )?muốn (?:kể|tâm sự|chia sẻ|nói chuyện)(?: thêm)? nữa[.!… ]*$/.test(latest)
    || /(?:ko|khong|chang|cha|het) (?:con )?muon (?:ke|tam su|chia se|noi(?: gi| chuyen)?)(?: them)? nua[.!… ]*$/.test(plain)
    || /^(?:kệ đi|nói nhiều làm gì)[.!… ]*$/.test(latest.trim());
  const silence = /^[.…\s]+$/.test(latest.trim());
  const listen = !draft && (silence || stop || reluctant || listeningOnly(messages));
  const invitesQuestion = INVITE_QUESTION.test(latest);
  const priorUser = messages[messages.length - 3];
  const continuing = priorUser?.role === 'user' && previous?.role === 'assistant';
  const repeatedOpening = previous?.role === 'assistant' && /^dạ[,.! ]/iu.test(previous.content);
  let dialogue = groupExample;
  let instruction = 'Nếu họ nói rõ chuyện khiến họ bực hoặc vui, đáp vào đúng chuyện đó rồi dừng. Nếu họ đang tự trách, phân biệt sự việc với suy đoán. Chưa rõ chuyện thì hỏi mở thật ngắn.';
  const dismissed = /(?:bảo|nói|kêu|chê) (?:là )?(?:mình |tớ |tôi )?(?:nghĩ nhiều|làm quá|nhạy cảm|chuyện bé xé ra to)/iu;
  if (stop) {
    instruction = 'Đồng ý dừng ngay trong một câu ngắn. Không nhắc lại yêu cầu, không hỏi xác nhận hay mời quay lại.';
  } else if (silence) {
    instruction = 'Người dùng vừa im lặng. Đáp một câu thật ngắn rằng bạn vẫn đang ở đây nghe họ, không hỏi hay thúc ép.';
  } else if (/(?:chỉ có|mỗi) (?:bạn|em|solen) (?:hiểu|nghe)|(?:chẳng|không) cần (?:nói chuyện|gặp|chơi) với ai|chẳng cần ai|(?:không|chẳng) ai (?:ngoài đời )?hiểu (?:mình|anh|em|tớ|tôi)/.test(latest)) {
    instruction = 'Trân trọng việc họ thấy thoải mái khi chia sẻ, nhưng giữ ranh giới mình là AI và nhắc nhẹ rằng kết nối với người thật ngoài đời vẫn rất quý. Tối đa 2 câu ngắn, không giảng đạo lý, không dùng "mình hiểu", "lắng nghe bạn" hay "nặng nề".';
  } else if (reluctant && !draft && continuing && dismissed.test(priorUser.content)) {
    dialogue = dismissedExample;
    instruction = 'Người kể đang giải thích vì sao họ ngại kể. Nhắc đúng cách người kia đã phản ứng và ảnh hưởng của nó. Không chào kết thúc, không hỏi.';
  } else if (reluctant && !draft) {
    instruction = 'Tôn trọng khi họ không muốn kể nữa. Không hỏi, không đoán nguyên nhân hay ép họ tiếp tục.';
  } else if (draft) {
    dialogue = requestExample;
    instruction = 'Viết một câu trong ngoặc kép để họ gửi cho người kia. Xác định ai đang làm gì và việc đó ảnh hưởng tới người nhắn ra sao. Nhờ người đó thực hiện một hành động cụ thể. Phân biệt giọng nói của người với âm lượng thiết bị. Giữ nguyên thời điểm người dùng nêu, không tự đặt giờ hay buổi.';
  } else if (listen) {
    if (/tiếng|ồn|gọi điện|nói to|mở nhạc/.test(latest)) dialogue = requestExample;
    instruction = 'Người dùng đã dặn chỉ lắng nghe. Không hỏi hay khuyên. ' + (LISTEN_REQUEST.test(latest)
      ? 'Nhận lời ngắn gọn bằng “Dạ”, không đoán tâm trạng.'
      : 'Đáp vào điều vừa kể. Nếu họ nhắc người khác, giữ đúng ai làm gì và ai bị ảnh hưởng. Không đảo vai, không mời kể lại. Nếu họ muốn dừng, đồng ý rồi dừng.');
  } else if (/ý (?:mình|tớ|tôi) là|chứ không phải|, không phải|bạn hiểu (?:sai|nhầm)/.test(latest)) {
    instruction = 'Họ vừa làm rõ ý. Chỉ đáp vào chi tiết họ nhấn mạnh. Bỏ hẳn cách hiểu bị bác bỏ, đừng biến lời phủ định thành so sánh hơn kém.';
  } else if (continuing && /rồi thì sao|lỡ .+ thì sao/.test(latest) && /(?:chưa|không|chẳng) dám/iu.test(priorUser.content)) {
    instruction = 'Họ chưa dám làm và đang hỏi chuyện gì có thể xảy ra. Trả lời bằng một khả năng cụ thể trong tình huống ấy, bắt đầu bằng “Nếu”. Không đoán cảm giác, không hỏi lại.';
  } else if (/(?:bạn (?:đã |có )?(?:bao giờ|từng)|chuyện (?:thật |riêng )?của bạn)/.test(latest)) {
    instruction = 'Nếu được hỏi về trải nghiệm riêng, nói rõ mình là AI nên không có chuyện đời riêng. Không chuyển câu hỏi sang người nhắn.';
  } else if (/còn (?:lý do|khả năng|cách giải thích) nào|có thể do gì/.test(latest)) {
    instruction = 'Nêu một khả năng khác bình thường và gần với dữ kiện nhất. Không hứa kết quả tốt, không hỏi ngược hay khuyên.';
  } else if (invitesQuestion) {
    instruction = 'Họ mời bạn hỏi. Chỉ hỏi một điều về chuyện đang kể.';
  } else if (/(?:mình|tớ|tôi) (?:cũng )?quen rồi[.!… ]*$/.test(latest)) {
    instruction = 'Đã quen chưa chắc là đã ổn. Không tự kết luận. Nếu chưa biết chuyện gì, chỉ hỏi một câu mở về điều họ đã quen, không hỏi họ đã ổn chưa.';
  } else if (dismissed.test(latest) && !/[?？]/.test(latest)) {
    dialogue = dismissedExample;
    instruction = 'Phân biệt lời nhận xét của người khác với sự thật. Ghi nhận việc lời kể bị gạt đi, đừng đoán ý tốt hay xấu của người kia.';
  } else if (/(?:vui|mừng|may).+(?:nhưng|mà |lại nhớ)/.test(latest)) {
    dialogue = changeExample;
    instruction = 'Ghi nhận cả hai ý. Giữ nguyên động từ và ý phủ định của người kể, đừng suy thêm kết quả. Không hỏi thêm.';
  } else if (name && /(?:biết|nhớ)\s+(?:mình|anh|em|chị|tớ|tôi)\s+tên\s+gì/i.test(latest)) {
    instruction = `Họ đang hỏi bạn có biết tên của họ không. Trả lời ngắn gọn, thân thiện rằng tên họ là ${name}.`;
  } else if ((/(?:bị|hay) đánh|bạo hành|đánh (?:mình|tớ|tôi|đập)|đe dọa/.test(latest) || /(?:(?:bo|ba|me|chong|vo|anh|chi|nguoi nha).{0,20}\bdanh\b|\bbi danh\b|\bbao hanh\b|\bdanh dap\b|\bde doa\b)/.test(plain)) && !listen) {
    instruction = 'Tin lời họ, không phán xét hay hỏi vặn. Hỏi nhẹ lúc này họ có an toàn không và gợi tìm một người lớn hoặc người đáng tin cậy để nói chuyện (nếu nguy hiểm tức thì gọi 113 hoặc 115).';
  } else if (/(?:viết code|lập trình|python|javascript|giải bài|làm bài tập|dịch (?:giúp|hộ|sang)|công thức nấu|thời tiết|tin tức|bóng đá|tỷ số|mua (?:laptop|điện thoại|xe gì)|giá vàng|chứng khoán|tử vi|xổ số)/i.test(latest)) {
    instruction = 'Đây là chủ đề ngoài phạm vi tâm lý và cảm xúc. Từ chối nhẹ nhàng trong một câu ngắn rằng Solen chỉ trò chuyện về cảm xúc và tâm sự, rồi hỏi nhẹ hôm nay họ thế nào.';
  } else if (justAsked) {
    instruction = 'Lượt trước bạn đã hỏi. Lần này viết đúng một câu trần thuật. Nếu họ trả lời, nêu chi tiết mới có ý nghĩa gì trong chuyện vừa kể. Nếu họ hỏi, trả lời trực tiếp. Kết bằng dấu chấm, không đặt câu hỏi.';
  } else if (/^(?:hôm nay )?(?:mình|tớ|tôi) (?:(?:vừa|mới|đã) (?:bán |chuyển |nghỉ việc|dọn )|(?:vừa |mới |đã )?trả mặt bằng)[^,.!?]{0,60}[.]?$/.test(latest) && !/vui|mừng|buồn|lo |sợ|tiếc|đau|nhưng|vì |mà |sao|không/.test(latest)) {
    dialogue = changeExample;
    instruction = 'Chưa biết người kể xem đây là tin vui hay buồn. Chỉ hỏi một câu trung tính về thay đổi vừa kể, giữ nguyên ý của họ.';
  } else if (continuing) {
    instruction = /[?？]\s*$/.test(latest)
      ? 'Họ đang hỏi trực tiếp một câu. Trả lời thẳng câu hỏi đó thật ngắn gọn và cụ thể, không lặp lại câu hỏi dưới dạng trần thuật.'
      : 'Nếu đang kể tiếp, nối chi tiết mới với chuyện trước bằng một câu trần thuật. Giữ đúng ý phủ định và các con số. Không phỏng vấn hay đề xuất cách giải quyết.';
  }
  if (repeatedOpening && !listen && !draft) instruction += ' Lượt trước đã dùng “Dạ”, lượt này vào thẳng nội dung.';
  if (/(?:^|[^\p{L}])(?:mày|tao|đm|đmm|vcl|vl|vkl|cc|đéo|cặc|lồn|đĩ|chó đẻ)(?=$|[^\p{L}])/iu.test(latest)) {
    instruction += ' Giữ bình tĩnh và tôn trọng: luôn xưng “mình”, gọi “bạn”, tuyệt đối không dùng “mày/tao” hay từ tục tĩu dù người dùng nặng lời hoặc yêu cầu.';
  }
  return {
    systemPrompt: buildSystemPrompt(scores, time, profile, name, dialogue) + '\nLƯỢT NÀY: ' + instruction,
    isSafetyMode: false,
    avoidFollowUp: listen || (!draft && !invitesQuestion && (justAsked || continuing)),
    listenOnly: listen,
  };
}

// Recognize some common unpunctuated follow-ups; do not rewrite them as statements.
const IMPLICIT_QUESTION = /^(?:(?:dạ|vậy|thế|à)[, ]+)*(?:(?:bạn )?(?:cảm thấy sao|thấy thế nào|thấy sao|nghĩ (?:gì|sao|thế nào)|có muốn|muốn (?:kể|nói|chia sẻ)|có thể (?:kể|nói|giải thích).{0,125}(?:không|chứ))|(?:có )?(?:điều gì|chuyện gì|tại sao|vì sao|thế nào)(?:\s|[.!…]|$))/iu;
const SAFETY_QUESTION = /^(?:(?:dạ|vậy)[, ]+)?(?:hiện (?:tại|giờ)[, ]+)?(?:bạn|bây giờ bạn) (?:có |vẫn |đang |ở |còn |thấy |cảm thấy |bị |nghĩ |muốn |cần )*(?:nơi an toàn|an toàn|gặp nguy hiểm|bị đe dọa|làm hại (?:bản thân|người khác)|tự làm đau|tự hại|tự sát|tự tử)/iu;

function respectListeningOnly(text: string) {
  const parts = text.split(/(?<=[.!?！？。])\s+|\n+/u);
  const kept = parts.filter((part) => {
    const sentence = part.trim();
    const question = /[?？]/u.test(sentence) || IMPLICIT_QUESTION.test(sentence);
    return !question || SAFETY_QUESTION.test(sentence);
  });
  return kept.join(' ').trim() || 'Mình nghe bạn.';
}

const VULGAR_REPLY = /(?:^|[^\p{L}])(?:đm|đmm|vcl|vl|vkl|đéo|cặc|lồn|đĩ|chó đẻ)(?=$|[^\p{L}])/iu;

// Chốt chặn cuối ở tầng code: đảm bảo tuyệt đối không lọt từ tục tĩu hay xưng hô mày/tao ra UI.
export function guardRespectfulTone(text: string): string {
  if (VULGAR_REPLY.test(text)) {
    return 'Mình vẫn giữ cách xưng mình và gọi bạn để trò chuyện cùng bạn nhé.';
  }

  return text
    .replace(/(^|[^\p{L}])(?<!lông\s)(mày)(?!\s*mò)(?=$|[^\p{L}])/giu, (_, prefix: string, word: string) =>
      `${prefix}${word[0] === word[0].toUpperCase() ? 'Bạn' : 'bạn'}`,
    )
    .replace(/(^|[^\p{L}])(tao)(?!\s*nhã)(?=$|[^\p{L}])/giu, (_, prefix: string, word: string) =>
      `${prefix}${word[0] === word[0].toUpperCase() ? 'Mình' : 'mình'}`,
    );
}

export function finishChatReply(reply: string, isSafetyMode: boolean, avoidFollowUp = false, listenOnly = false) {
  if (isSafetyMode) return guardRespectfulTone(softenAcknowledgments(reply.replace(/^Tôi /, 'Mình ')));

  // Bỏ biểu tượng trang trí cuối câu, giữ nguyên nội dung được trích dẫn.
  let text = softenAcknowledgments(stripGenericCloser(reply)).replace(/[\s\u{1F300}-\u{1FAFF}✨\uFE0F]+$/u, '');
  if (reply && !text) return 'Mình nghe bạn.';
  if (listenOnly) {
    const kept = respectListeningOnly(text);
    return guardRespectfulTone(/^dạ[.!]?$/iu.test(kept) ? 'Dạ, mình nghe bạn.' : kept);
  }
  // Giữ lời nhận khi đứng riêng, bỏ lời dẫn lặp trước câu trả lời đã đủ ý.
  text = text.replace(/^(?:Dạ, )?mình nghe(?: bạn(?: kể| nói)?)?(?: đây)?[.!]\s+(?=[A-ZÀ-Ỹ])/iu, '');
  text = text.replace(/^Dạ, bạn (?=(?:có muốn|cảm thấy|thấy|nghĩ) [^.!?]+\?)/iu, 'Bạn ');
  // Khi lượt trước vừa hỏi rồi (avoidFollowUp), bỏ câu hỏi phụ tách riêng sau câu trần thuật để tránh hỏi dồn như vòng lặp.
  if (avoidFollowUp && !/an toàn|nguy hiểm|cấp cứu|làm (?:đau|hại)|tự tử|tự sát|bạo lực|bị đánh/iu.test(text)) {
    text = text.replace(/([.!])\s+[^.!?“”"]+\?$/u, '$1');
  }
  // Bỏ câu mở đầu sáo "Mình hiểu (là/rằng)..." khi phía sau vẫn còn vế nội dung chính.
  text = text.replace(/^(?:Dạ,\s*)?Mình hiểu(?: rồi)?(?:\s+(?:là|rằng|điều bạn (?:vừa chia sẻ|đang nói)|những gì bạn đang (?:nói|chia sẻ)))?(?:[,.!]\s+|\s+(?=(?:bạn|việc|chuyện|có vẻ|hôm nay|lúc này)\b))([a-zà-ỹA-ZÀ-Ỹ])/iu, (_, next: string) => next.toUpperCase());
  if (/^dạ[.!]?$/iu.test(text)) text = 'Dạ, mình vẫn đang nghe bạn.';
  return guardRespectfulTone(text);
}

const GENERIC_CLOSER = /^(?:nếu (?:bạn )?(?:muốn|cần)(?: nói thêm| chia sẻ thêm)?,? )?mình (?:luôn )?(?:sẵn sàng (?:lắng )?nghe|ở đây để (?:lắng )?nghe)(?: bạn)?[.!]?$/i;

// Bỏ câu kết sáo ("Nếu muốn nói thêm, mình sẵn sàng nghe") khi trước đó đã có câu nội dung.
export function stripGenericCloser(text: string) {
  const sentences = text.match(/[^.?!]+[.?!]*\s*/g) ?? [text];
  const last = sentences[sentences.length - 1]?.trim() ?? '';

  return sentences.length > 1 && GENERIC_CLOSER.test(last) ? sentences.slice(0, -1).join('').trim() : text;
}

export function cleanReply(text: string) {
  return text
    .replace(/<(?:end_of_turn|\|im_end\||\|eot_id\|)>/g, '')
    .replace(/[\u0000\u200B-\u200D\uFEFF\uFFFC\u00A0]/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
