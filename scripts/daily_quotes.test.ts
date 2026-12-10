import assert from 'node:assert/strict';

import { quoteFor } from '../src/data/daily_quotes';

const day = new Date(2026, 11, 10);
assert.equal(quoteFor(80, day), quoteFor(80, new Date(2026, 11, 10, 22)), 'cùng ngày cùng câu');
assert.notEqual(quoteFor(80, day, 0), quoteFor(80, day, 1), 'chạm thì ra câu khác');
assert.ok(quoteFor(undefined, day).length > 0);
const week = new Set(Array.from({ length: 7 }, (_, i) => quoteFor(30, new Date(2026, 11, 10 + i))));
assert.ok(week.size >= 4, 'bảy ngày liền không lặp quá nhiều');
console.log('daily_quotes ok');
