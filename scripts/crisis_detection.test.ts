import assert from 'node:assert/strict';

import { containsCrisisLanguage } from '../src/utils/crisis_detection';

const shouldMatch = [
  'tôi muốn chết',
  'toi muon chet',
  'không còn muốn sống nữa',
  'sống để làm gì',
  'tự tử',
  'tôi hay tự làm đau bản thân',
  'I want to die',
];
const shouldNotMatch = ['từ từ thôi', 'hôm nay vui', ''];

shouldMatch.forEach((text) => assert.equal(containsCrisisLanguage(text), true, text));
shouldNotMatch.forEach((text) => assert.equal(containsCrisisLanguage(text), false, text));

console.log('crisis_detection ok');
