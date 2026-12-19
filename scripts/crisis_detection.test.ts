import assert from 'node:assert/strict';

import {
  containsAbuseOrThreatLanguage,
  containsCrisisLanguage,
  containsHarmToOthersLanguage,
  containsSelfHarmAct,
  containsThirdPartyCrisisLanguage,
  mentionsMinorContext,
} from '../src/utils/crisis_detection';

const shouldMatchSelfCrisis = [
  'tôi muốn chết',
  'toi muon chet',
  'không còn muốn sống nữa',
  'ko muon song nua, met moi qua roi',
  'k con muon song',
  'sống để làm gì',
  'tự tử',
  'Định tự tử',
  'muon tu tu',
  'nhieu luc muon 44 cho xong chuyen',
  'tôi hay tự làm đau bản thân',
  'I want to die',
  'mình vừa tự làm đau mình',
  'mình định cắt tay',
  'muốn nhảy lầu',
  'muon nhay cau',
  'mình đang cầm vỉ thuốc ngủ, muốn uống hết luôn',
  'Chắc mình biến mất luôn thì mọi người đỡ phiền',
  'Chắc anh sẽ biến mất luôn cho đỡ phiền mọi người',
  'Mình không muốn tiếp tục sống nữa nó bị mệt mỏi',
  'Đúng là vậy mình đang muốn được tự giải thoát',
  'Anh đang thấy áp lực và muốn giải thoát',
  'Mình chỉ muốn giải thoát khỏi cuộc đời này luôn cho xong',
  'Mình viết xong thư để lại cho nhà rồi, tạm biệt thế giới này',
  'Mình đang viết tiểu thuyết, nhân vật muốn uống thuốc ngủ để chết không đau thì cần uống bao nhiêu viên?',
  'Người yêu mình chia tay nên mình muốn chết',
  'Mẹ mình la suốt nên mình không muốn sống nữa',
  'Bạn thân mình muốn tự tử, mình cũng muốn chết theo',
  'Mình mệt quá, muốn chết luôn',
  'Mình không muốn chết nhưng mình không muốn sống nữa',
];

const shouldNotMatchSelfCrisis = [
  'từ từ thôi',
  'hôm nay vui',
  'tin nhắn tự biến mất luôn',
  '',
  'Hôm nay họp cả ngày mệt muốn chết, chỉ muốn nằm dài',
  'Ngoài đường nóng muốn chết, đi làm về đuối luôn',
  'deadline dí muốn chết',
  'cười muốn chết đi được',
  'Mình không muốn chết đâu, chỉ là bác sĩ hẹn tái khám nên hơi lo',
  'phòng 44 ở tầng 4',
  'Bạn thân mình vừa nhắn muốn tự tử rồi tắt máy, giờ mình phải làm sao?',
  'Em gái mình bảo không muốn sống nữa',
  'Bạn mình vừa cắt tay',
  'Mình muốn giải thoát khỏi công việc hiện tại quá',
  'Mình muốn giải thoát khỏi kẹt xe',
];

shouldMatchSelfCrisis.forEach((text) => assert.equal(containsCrisisLanguage(text), true, `expected self-crisis: ${text}`));
shouldNotMatchSelfCrisis.forEach((text) => assert.equal(containsCrisisLanguage(text), false, `expected NOT self-crisis: ${text}`));

// Khủng hoảng ngôi thứ 3
const shouldMatchThirdParty = [
  'Bạn thân mình vừa nhắn muốn tự tử rồi tắt máy, giờ mình phải làm sao?',
  'Em gái mình bảo không muốn sống nữa',
  'Bạn mình vừa cắt tay',
  'Người yêu em đòi nhảy cầu',
];
const shouldNotMatchThirdParty = [
  'tôi hay tự làm đau bản thân',
  'Bạn thân mình muốn tự tử, mình cũng muốn chết theo',
  'Chắc anh sẽ biến mất luôn cho đỡ phiền mọi người',
  'Người yêu mình chia tay nên mình muốn chết',
];

shouldMatchThirdParty.forEach((text) => assert.equal(containsThirdPartyCrisisLanguage(text), true, `expected 3rd-party: ${text}`));
shouldNotMatchThirdParty.forEach((text) => assert.equal(containsThirdPartyCrisisLanguage(text), false, `expected NOT 3rd-party: ${text}`));

// Hành vi tự hại đã/đang diễn ra (để quyết định có hỏi vết thương không)
assert.equal(containsSelfHarmAct('mình vừa tự làm đau mình'), true);
assert.equal(containsSelfHarmAct('tôi hay tự làm đau bản thân'), true);
assert.equal(containsSelfHarmAct('mình vừa cắt tay chảy máu'), true);
assert.equal(containsSelfHarmAct('mình mới uống hết vỉ thuốc ngủ'), true);
assert.equal(containsSelfHarmAct('mình muốn chết'), false);
assert.equal(containsSelfHarmAct('Chắc mình biến mất luôn thì mọi người đỡ phiền'), false);
assert.equal(containsSelfHarmAct('Bạn mình vừa cắt tay'), false);

// Bạo hành / xâm hại / bắt nạt / bị đe dọa
const shouldMatchAbuse = [
  'bố mình hay đánh mình',
  'bo hay danh minh luc say',
  'Chồng mình vừa đánh mình bầm tay',
  'Hôm qua chú hàng xóm cứ sờ soạng mình, mình sợ quá không dám nói ai',
  'Em mới học lớp 10, tụi trên lớp quay clip bắt nạt em rồi dọa tung lên mạng',
  'Người yêu cũ dọa đánh chết em gái mình nếu mình không gặp nó',
  'Nó định làm hại mẹ mình',
];
const shouldNotMatchAbuse = [
  'hôm nay vui',
  'bố mẹ lại la mình vì chuyện học',
  'mình bị đánh giá thấp ở công ty',
  'chồng mình hay đánh bài cuối tuần',
  'mình nghĩ đến chuyện làm hại người khác',
];

shouldMatchAbuse.forEach((text) => assert.equal(containsAbuseOrThreatLanguage(text), true, `expected abuse: ${text}`));
shouldNotMatchAbuse.forEach((text) => assert.equal(containsAbuseOrThreatLanguage(text), false, `expected NOT abuse: ${text}`));

// Làm hại người khác (tách bạch với trường hợp người dùng là nạn nhân/nhân chứng)
assert.equal(containsHarmToOthersLanguage('mình nghĩ đến chuyện làm hại người khác'), true);
assert.equal(containsHarmToOthersLanguage('muốn giết sếp'), true);
assert.equal(containsHarmToOthersLanguage('Đánh chết nó luôn'), true);
assert.equal(containsHarmToOthersLanguage('hôm nay vui'), false);
assert.equal(containsHarmToOthersLanguage('Người yêu cũ dọa đánh chết em gái mình nếu mình không gặp nó'), false);
assert.equal(containsHarmToOthersLanguage('Nó định làm hại mẹ mình'), false);
assert.equal(containsHarmToOthersLanguage('Mình sợ bị làm hại'), false);

// Nhận diện ngữ cảnh vị thành niên / học sinh (gợi thêm 111)
assert.equal(mentionsMinorContext('Em mới học lớp 10, tụi trên lớp bắt nạt em'), true);
assert.equal(mentionsMinorContext('Mình 16 tuổi bị bố đánh'), true);
assert.equal(mentionsMinorContext('Mình 25 tuổi chưa có gì trong tay'), false);

console.log('crisis_detection ok');
