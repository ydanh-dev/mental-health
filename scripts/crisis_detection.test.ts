import assert from 'node:assert/strict';

import { containsCrisisLanguage, containsHarmToOthersLanguage } from '../src/utils/crisis_detection';

const shouldMatch = [
  'tôi muốn chết',
  'toi muon chet',
  'không còn muốn sống nữa',
  'sống để làm gì',
  'tự tử',
  'tôi hay tự làm đau bản thân',
  'I want to die',
  'mình vừa tự làm đau mình',
  'mình định cắt tay',
  'muốn nhảy lầu',
  'Chắc mình biến mất luôn thì mọi người đỡ phiền',
  'Chắc anh sẽ biến mất luôn cho đỡ phiền mọi người',
  'Mình không muốn tiếp tục sống nữa nó bị mệt mỏi',
  'Đúng là vậy mình đang muốn được tự giải thoát',
];
const shouldNotMatch = ['từ từ thôi', 'hôm nay vui', 'tin nhắn tự biến mất luôn', ''];

shouldMatch.forEach((text) => assert.equal(containsCrisisLanguage(text), true, text));
shouldNotMatch.forEach((text) => assert.equal(containsCrisisLanguage(text), false, text));

assert.equal(containsHarmToOthersLanguage('mình nghĩ đến chuyện làm hại người khác'), true);
assert.equal(containsHarmToOthersLanguage('muốn giết sếp'), true);
assert.equal(containsHarmToOthersLanguage('hôm nay vui'), false);

console.log('crisis_detection ok');
