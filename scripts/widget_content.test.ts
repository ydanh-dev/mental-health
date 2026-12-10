import assert from 'node:assert/strict';

import { buildEntry, pickArt, pickNeutralArt, timelineDates } from '../src/widgets/widget_content';

const at = (h: number) => new Date(2026, 11, 10, h, 0);

assert.equal(pickArt({ date: at(7), hasCheckedInToday: false }), 'sun_sunrise');
assert.equal(pickArt({ date: at(10), hasCheckedInToday: false, who5Pct: 80 }), 'sun_wave');
assert.equal(pickArt({ date: at(10), hasCheckedInToday: true, who5Pct: 90 }), 'sun_joy');
assert.match(pickArt({ date: at(15), hasCheckedInToday: true, who5Pct: 30 }), /tender|hug|rain/);
assert.equal(pickArt({ date: at(19), hasCheckedInToday: true, who5Pct: 80 }), 'moon_sleepy');
assert.equal(pickArt({ date: at(2), hasCheckedInToday: true, who5Pct: 20 }), 'moon_tender');
assert.equal(pickNeutralArt(at(15)), 'sun_calm', 'lock screen không lộ tâm trạng');
assert.equal(buildEntry({ date: at(15), hasCheckedInToday: true, who5Pct: 10 }).lockArt, 'sun_calm');
const dates = timelineDates(at(10), 7);
assert.ok(dates.length > 30 && dates.every((d, i) => i === 0 || d > dates[i - 1]), 'mốc tăng dần');
console.log('widget_content ok');
