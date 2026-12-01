// Checks the Time tools: the shared date and clock helpers, and the built pages.
// Run: node _build/test-time-tools.mjs (after node _build/build-time-tools.mjs and build-kitchen.mjs)
// The live timers themselves are checked in a browser; see _build/README.md.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { TIME_TOOLS, timeToolUrl } from './time-tools/list.mjs';
import { PRESETS } from './time-tools/countdown-timer.mjs';

const require = createRequire(import.meta.url);
const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const T = require('../assets/js/time-tools.js');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');

let fails = 0, passes = 0;
function check(cond, msg) { if (cond) passes++; else { fails++; console.log('FAIL', msg); } }
const eq = (a, b, msg) => check(JSON.stringify(a) === JSON.stringify(b), `${msg} (got ${JSON.stringify(a)}, want ${JSON.stringify(b)})`);

// ── Dates (the spec's own examples first) ────────────────────────────────────
eq(T.countDays('2027-01-01', '2027-01-31', false), 30, 'Jan 1 to Jan 31 is 30 days');
eq(T.countDays('2027-01-01', '2027-01-31', true), 31, 'counting both dates is 31');
eq(T.addDays('2027-01-01', 30), '2027-01-31', 'Jan 1 + 30 days');
eq(T.weekday('2027-01-31'), 'Sunday', 'Jan 31, 2027 is a Sunday');
eq(T.weekday('2027-03-14'), 'Sunday', 'Mar 14, 2027 is a Sunday');
eq(T.weekday('2026-12-25'), 'Friday', 'Christmas 2026 is a Friday');
eq(T.ageOn('1991-11-28', '2026-11-28'), { years: 35, months: 0, days: 0 }, 'age on a birthday');
eq(T.weeksAndDays(45), '6 weeks and 3 days', '45 days in weeks');
eq(T.weeksAndDays(14), '2 weeks', 'whole weeks');
eq(T.weeksAndDays(1), '1 day', 'one day');
eq(T.weeksAndDays(-45), '6 weeks and 3 days', 'weeks and days of a negative count');
eq(T.countDays('2027-01-31', '2027-01-01', false), -30, 'end before start is negative');
eq(T.countDays('2027-01-31', '2027-01-01', true), -31, 'end before start, both dates');
eq(T.countDays('2027-01-01', '2027-01-01', false), 0, 'same day is 0');
eq(T.countDays('2027-01-01', '2027-01-01', true), 1, 'same day, both dates, is 1');
eq(T.longDate('2027-01-31'), 'January 31, 2027', 'long date');
eq(T.fullDate('2026-11-28'), 'Saturday, November 28, 2026', 'full date');

// Leap years and month ends
eq(T.daysBetween('2024-02-28', '2024-03-01'), 2, 'leap year February');
eq(T.daysBetween('2027-02-28', '2027-03-01'), 1, 'non-leap February');
eq(T.daysBetween('2026-01-01', '2027-01-01'), 365, 'a year');
eq(T.daysBetween('2028-01-01', '2029-01-01'), 366, 'a leap year');
eq(T.addDays('2027-03-14', -30), '2027-02-12', 'subtract days');
eq(T.addDays('2026-12-25', 10000), '2054-05-12', '10,000 days on');
eq(T.parseYmd('2027-02-29'), null, 'Feb 29 2027 does not exist');
eq(T.parseYmd('2028-02-29'), { y: 2028, m: 2, d: 29 }, 'Feb 29 2028 does');
eq(T.parseYmd('2027-13-01'), null, 'month 13');
eq(T.parseYmd(''), null, 'empty');
eq(T.ageOn('2000-01-31', '2000-03-01'), { years: 0, months: 1, days: 1 }, 'Jan 31 + a month lands on Feb 29 in 2000');
eq(T.ageOn('2001-01-31', '2001-03-01'), { years: 0, months: 1, days: 1 }, 'Jan 31 + a month is Feb 28 in 2001');
eq(T.ageOn('2000-02-29', '2027-02-28'), { years: 27, months: 0, days: 0 }, 'leap-day birthday in a non-leap year');
eq(T.ageOn('2000-02-29', '2027-03-01'), { years: 27, months: 0, days: 1 }, 'the day after');
eq(T.ageOn('1990-06-15', '2026-06-14'), { years: 35, months: 11, days: 30 }, 'the day before a birthday');
eq(T.ageOn('2027-01-01', '2026-01-01'), null, 'check date before birth');

// DST never adds or loses a day: count every day for 4 years against a plain loop.
let d = '2025-01-01';
for (let i = 1; i <= 1461; i++) {
  const next = T.addDays(d, 1);
  check(T.daysBetween(d, next) === 1, `one day after ${d}`);
  d = next;
}
eq(d, '2029-01-01', '1461 days from 2025-01-01');

// Ages agree with a brute-force month walk on a spread of dates.
for (let b = '1999-12-15', i = 0; i < 200; i++, b = T.addDays(b, 37)) {
  const on = T.addDays(b, 17 + i * 53);
  const a = T.ageOn(b, on);
  const back = T.addMonths(T.parseYmd(b), a.years * 12 + a.months);
  check(T.daysBetween(T.ymd(back), on) === a.days && a.months < 12 && a.days >= 0, `age ${b} -> ${on}`);
}

// ── Presets pick the next one, today included ────────────────────────────────
eq(T.nextOccurrence(12, 25, '2026-11-29'), '2026-12-25', 'Christmas from Nov 29');
eq(T.nextOccurrence(12, 25, '2026-12-25'), '2026-12-25', 'Christmas on Christmas Day');
eq(T.nextOccurrence(12, 25, '2026-12-26'), '2027-12-25', 'Christmas from Boxing Day');
eq(T.nextOccurrence(1, 1, '2026-11-29'), '2027-01-01', 'New Year from Nov 29');
eq(T.nextOccurrence(2, 14, '2026-11-29'), '2027-02-14', 'Valentine\'s from Nov 29');
eq(T.nextOccurrence(10, 31, '2026-11-29'), '2027-10-31', 'Halloween from Nov 29');
eq(T.nextOccurrence(10, 31, '2026-10-31'), '2026-10-31', 'Halloween on Halloween');
eq(PRESETS.map((p) => `${p.month}-${p.day}`), ['12-25', '1-1', '2-14', '10-31'], 'preset dates');

// ── Countdown ────────────────────────────────────────────────────────────────
const at = (date, time) => T.localMoment(date, time);
let c = T.countdown('2026-12-25', '00:00', at('2026-11-29', '22:20'));
eq([c.state, c.days, c.hours, c.minutes, c.seconds], ['counting', 25, 1, 40, 0], 'Nov 29 22:20 to Christmas');
c = T.countdown('2026-12-25', '00:00', new Date(at('2026-12-24', '23:59').getTime() + 59500));
eq([c.state, c.seconds], ['counting', 1], 'half a second left shows 1 second');
c = T.countdown('2026-12-25', '00:00', at('2026-12-25', '00:00'));
eq(c.state, 'today', 'at the moment it is today');
c = T.countdown('2026-12-25', '00:00', at('2026-12-25', '23:59'));
eq([c.state, c.days, c.seconds], ['today', 0, 0], 'later that day, still today, no negatives');
c = T.countdown('2026-12-25', '18:00', at('2026-12-25', '12:00'));
eq([c.state, c.hours], ['counting', 6], 'an evening event counts down through the day');
c = T.countdown('2026-12-25', '00:00', at('2026-12-26', '00:00'));
eq(c.state, 'past', 'the next day it has passed');
check(['days', 'hours', 'minutes', 'seconds'].every((k) => c[k] === 0), 'past never shows negatives');
// Around the US spring-forward night: counts the real hours to the local moment
// (47 in US zones that change clocks, 48 elsewhere).
c = T.countdown('2027-03-15', '00:00', at('2027-03-13', '00:00'));
const realHours = Math.round((at('2027-03-15', '00:00') - at('2027-03-13', '00:00')) / 3600000);
check(c.state === 'counting' && c.days * 24 + c.hours === realHours, `countdown across a DST change (got ${c.days}d ${c.hours}h, want ${realHours}h)`);

// Share links
eq(T.shareQuery({ date: '2026-12-25', time: '00:00', name: 'Christmas' }), '?date=2026-12-25&name=Christmas', 'link without a time');
eq(T.shareQuery({ date: '2026-12-25', time: '18:30', name: '' }), '?date=2026-12-25&time=18%3A30', 'link with a time, no name');
eq(T.readQuery('?date=2026-12-25&name=Christmas'), { date: '2026-12-25', time: '00:00', name: 'Christmas' }, 'read a link');
eq(T.readQuery(T.shareQuery({ date: '2027-06-05', time: '14:05', name: 'Mom & Dad\'s 40th <3' })), { date: '2027-06-05', time: '14:05', name: 'Mom & Dad\'s 40th <3' }, 'round trip with odd characters');
eq(T.readQuery('?date=2026-02-30'), null, 'impossible date in a link');
eq(T.readQuery('?date=tomorrow'), null, 'junk date in a link');
eq(T.readQuery(''), null, 'no link');
eq(T.readQuery('?date=2026-12-25&time=25:00').time, '00:00', 'bad time falls back to midnight');
eq(T.readQuery(`?date=2026-12-25&name=${'x'.repeat(200)}`).name.length, 60, 'long names are cut to 60');
eq(T.time12('00:00'), '12:00 AM', 'midnight');
eq(T.time12('12:05'), '12:05 PM', 'noon');
eq(T.time12('18:30'), '6:30 PM', 'evening');

// ── Clocks ───────────────────────────────────────────────────────────────────
eq(T.stopwatchText(0), '00:00:00.0', 'stopwatch zero');
eq(T.stopwatchText(754500), '00:12:34.5', 'spec example');
eq(T.stopwatchText(3912300), '01:05:12.3', 'past an hour');
eq(T.stopwatchText(99), '00:00:00.0', 'rounds down to the tenth');
eq(T.stopwatchText(90000000), '25:00:00.0', 'past a day');
eq(T.timerText(25 * 60000), '25:00', 'Pomodoro 25:00');
eq(T.timerText(60000 - 1), '01:00', 'a timer rounds up');
eq(T.timerText(90 * 60000), '1:30:00', '90 minutes');
eq(T.spoken(754500, true), '12 minutes 34.5 seconds', 'spoken stopwatch');
eq(T.spoken(25 * 60000), '25 minutes 0 seconds', 'spoken timer');

// ── Pomodoro ─────────────────────────────────────────────────────────────────
eq([T.minutes('focus', 25), T.minutes('focus', 4), T.minutes('focus', 91), T.minutes('focus', 10.5), T.minutes('focus', '')], [25, null, null, null, null], 'focus range 5 to 90');
eq([T.minutes('short', 1), T.minutes('short', 30), T.minutes('short', 31)], [1, 30, null], 'short break 1 to 30');
eq([T.minutes('long', 5), T.minutes('long', 60), T.minutes('long', 4)], [5, 60, null], 'long break 5 to 60');
eq(T.POMODORO.focus[2] + T.POMODORO.short[2] + T.POMODORO.long[2], 45, 'defaults 25 / 5 / 15');
const seq = [];
for (let b = { kind: 'focus', round: 1, done: 0 }, i = 0; i < 10; i++) { seq.push(T.blockLabel(b)); b = T.nextBlock(b, true); }
eq(seq, ['Focus 1 of 4', 'Short break', 'Focus 2 of 4', 'Short break', 'Focus 3 of 4', 'Short break', 'Focus 4 of 4', 'Long break', 'Focus 1 of 4', 'Short break'], 'block order');
let b = { kind: 'focus', round: 1, done: 0 };
b = T.nextBlock(b, true); eq(b.done, 1, 'a finished focus block counts');
b = T.nextBlock(b, true); b = T.nextBlock(b, false); eq([b.kind, b.done], ['short', 1], 'a skipped focus block does not');
b = T.nextBlock({ kind: 'long', round: 4, done: 4 }, true); eq([b.kind, b.round, b.done], ['focus', 1, 4], 'after the long break, round 1');

// ── Laps ─────────────────────────────────────────────────────────────────────
eq(T.lapMarks([]), { fastest: -1, slowest: -1 }, 'no laps');
eq(T.lapMarks([5000]), { fastest: -1, slowest: -1 }, 'one lap, no labels');
eq(T.lapMarks([5000, 4000, 6000]), { fastest: 1, slowest: 2 }, 'fastest and slowest');
eq(T.lapMarks([5000, 5000]), { fastest: -1, slowest: -1 }, 'all equal, no labels');
eq(T.lapMarks([4000, 6000, 4000, 6000]), { fastest: 0, slowest: 1 }, 'ties go to the first');

// ── Pages ────────────────────────────────────────────────────────────────────
const sitemap = read('sitemap.xml'), home = read('index.html'), llms = read('llms.txt');
const specTitles = {
  'countdown-timer': 'Countdown Timer | Count Down to Any Date, Free | Lazy Cat Tools',
  'pomodoro-timer': 'Pomodoro Timer | Focus Timer, 25/5, Free | Lazy Cat Tools',
  'date-calculator': 'Date Calculator | Days Between Dates &amp; Add Days, Free | Lazy Cat Tools',
  stopwatch: 'Stopwatch | Free Online Stopwatch with Laps | Lazy Cat Tools',
};
for (const t of TIME_TOOLS) {
  const url = timeToolUrl(t), html = read(`${url.slice(1)}index.html`);
  check(html.includes(`<title>${specTitles[t.slug]}</title>`), `${t.slug}: spec title`);
  check(html.includes(`<h1>${t.name}</h1>`), `${t.slug}: H1`);
  check(html.includes(`<link rel="canonical" href="https://lazycattools.com${url}">`), `${t.slug}: canonical`);
  check(sitemap.includes(`<loc>https://lazycattools.com${url}</loc>`), `${t.slug}: in the sitemap`);
  check(new RegExp(`<loc>https://lazycattools.com${url}</loc>\\s*<changefreq>monthly</changefreq>\\s*<priority>0.8</priority>`).test(sitemap), `${t.slug}: monthly, 0.8`);
  check(home.includes(`href="${url}" class="tool-card-link"`), `${t.slug}: homepage card`);
  check(llms.includes(`(https://lazycattools.com${url})`), `${t.slug}: llms.txt`);
  const faqs = (html.match(/<details/g) || []).length;
  check(faqs >= 4 && faqs <= 5, `${t.slug}: 4 or 5 FAQs (got ${faqs})`);
  check(/"@type": "FAQPage"/.test(html), `${t.slug}: FAQ schema`);
  check(html.includes('Everything runs in your browser'), `${t.slug}: browser-only section`);
  check(html.includes('Nothing you enter leaves your device'), `${t.slug}: privacy note by the tool`);
  check(html.includes('<h2 id="more-tools-heading">More time tools</h2>'), `${t.slug}: More time tools`);
  for (const o of TIME_TOOLS.filter((x) => x !== t)) check(html.includes(`<li><a href="${timeToolUrl(o)}">${o.name}</a></li>`), `${t.slug}: links to ${o.slug}`);
  check(html.includes('<li><a href="/#time-tools">All free tools</a></li>'), `${t.slug}: link back to the homepage list`);
  check(/assets\/js\/time-tools\.js\?v=[0-9a-f]{8}/.test(html) && /tool\.js\?v=[0-9a-f]{8}/.test(html), `${t.slug}: hashed scripts`);
  check(!/—/.test(html.replace(/<script[\s\S]*?<\/script>/g, '')), `${t.slug}: no em dashes in the page text`);
  check(html.indexOf('ad-mid') > html.indexOf('class="tool-card"'), `${t.slug}: ad below the tool`);
  const ids = [...html.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  check(ids.length === new Set(ids).size, `${t.slug}: ids are unique`);
  const js = read(`${url.slice(1)}tool.js`);
  for (const id of [...js.matchAll(/\$\('([a-z-]+)'\)/g)].map((m) => m[1])) check(ids.includes(id), `${t.slug}: tool.js uses #${id}, which exists`);
  if (t.slug !== 'date-calculator') check(html.includes('runs while this page is open. If you close the tab, it stops.'), `${t.slug}: open-page line`);
  if (t.slug === 'countdown-timer' || t.slug === 'date-calculator') check(html.includes('Uses your device\'s time zone'), `${t.slug}: time zone line`);
}
const sound = read('time-tools/pomodoro-timer/index.html');
check(/<input type="checkbox" id="po-sound">/.test(sound), 'Pomodoro sound toggle is off by default');
check(!/autoplay|<audio/.test(sound), 'no audio element plays on its own');
check(!/<input[^>]+id="dc-both"[^>]+checked/.test(read('time-tools/date-calculator/index.html')), 'count both dates is off by default');
check((sitemap.match(/<loc>/g) || []).length >= 95, 'sitemap has at least 95 URLs');

console.log(`${passes} passed, ${fails} failed`);
process.exit(fails ? 1 : 0);
