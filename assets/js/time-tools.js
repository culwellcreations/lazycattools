// Shared time handling for the Time tools. Pure date and clock helpers first
// (also used by the Node test), then a few browser helpers.
// Calendar dates are handled as "YYYY-MM-DD" strings and counted in UTC days,
// so daylight-saving changes never add or lose a day. Clock times use the
// visitor's own time zone.
(function (root) {
  'use strict';
  const isNode = typeof module !== 'undefined' && module.exports;

  const DAY = 86400000;
  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const pad = (n, w = 2) => String(n).padStart(w, '0');
  const plural = (n, word) => `${n.toLocaleString('en-US')} ${word}${Math.abs(n) === 1 ? '' : 's'}`;

  // ── Calendar dates ─────────────────────────────────────────────────────────
  const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

  function parseYmd(s) {
    const m = DATE_RE.exec(String(s || ''));
    if (!m) return null;
    const y = +m[1], mo = +m[2], d = +m[3];
    if (mo < 1 || mo > 12 || d < 1 || d > daysInMonth(y, mo)) return null;
    return { y, m: mo, d };
  }
  const daysInMonth = (y, m) => new Date(Date.UTC(y, m, 0)).getUTCDate();
  const toUtc = (p) => Date.UTC(p.y, p.m - 1, p.d);
  const fromUtc = (ms) => { const t = new Date(ms); return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate() }; };
  const ymd = (p) => `${pad(p.y, 4)}-${pad(p.m)}-${pad(p.d)}`;

  // Today's date where the visitor is.
  const todayYmd = (now = new Date()) => ymd({ y: now.getFullYear(), m: now.getMonth() + 1, d: now.getDate() });

  // Whole days from a to b (b - a), negative when b is earlier.
  const daysBetween = (a, b) => Math.round((toUtc(parseYmd(b)) - toUtc(parseYmd(a))) / DAY);

  const addDays = (s, n) => ymd(fromUtc(toUtc(parseYmd(s)) + n * DAY));
  const weekday = (s) => WEEKDAYS[new Date(toUtc(parseYmd(s))).getUTCDay()];
  const longDate = (s) => { const p = parseYmd(s); return `${MONTHS[p.m - 1]} ${p.d}, ${p.y}`; };
  const fullDate = (s) => `${weekday(s)}, ${longDate(s)}`;

  // 45 -> "6 weeks and 3 days"
  function weeksAndDays(n) {
    const a = Math.abs(n), w = Math.floor(a / 7), d = a % 7;
    if (!w) return plural(d, 'day');
    if (!d) return plural(w, 'week');
    return `${plural(w, 'week')} and ${plural(d, 'day')}`;
  }

  // Days between, optionally counting both the start and the end date.
  function countDays(start, end, both) {
    const n = daysBetween(start, end);
    return both ? n + (n < 0 ? -1 : 1) : n;
  }

  // Add whole months, keeping the day where the month allows (Jan 31 + 1 month = Feb 28).
  function addMonths(p, k) {
    const total = p.y * 12 + (p.m - 1) + k;
    const y = Math.floor(total / 12), m = (total % 12) + 1;
    return { y, m, d: Math.min(p.d, daysInMonth(y, m)) };
  }

  // Age on a date, in years, months and days. null if `on` is before `birth`.
  function ageOn(birth, on) {
    const b = parseYmd(birth), o = parseYmd(on);
    if (toUtc(o) < toUtc(b)) return null;
    let months = (o.y - b.y) * 12 + (o.m - b.m);
    if (toUtc(addMonths(b, months)) > toUtc(o)) months--;
    const days = Math.round((toUtc(o) - toUtc(addMonths(b, months))) / DAY);
    return { years: Math.floor(months / 12), months: months % 12, days };
  }

  // The next time a month and day comes round, today included.
  function nextOccurrence(month, day, today) {
    const t = parseYmd(today);
    const thisYear = { y: t.y, m: month, d: Math.min(day, daysInMonth(t.y, month)) };
    if (toUtc(thisYear) >= toUtc(t)) return ymd(thisYear);
    return ymd({ y: t.y + 1, m: month, d: Math.min(day, daysInMonth(t.y + 1, month)) });
  }

  // ── Clock times ────────────────────────────────────────────────────────────
  const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
  const validTime = (s) => TIME_RE.test(String(s || ''));

  // A calendar date and "HH:MM" as a moment in the visitor's own time zone.
  function localMoment(date, time) {
    const p = parseYmd(date);
    const [h, mi] = (validTime(time) ? time : '00:00').split(':').map(Number);
    return new Date(p.y, p.m - 1, p.d, h, mi, 0, 0);
  }

  // "18:30" -> "6:30 PM"
  function time12(s) {
    const [h, m] = s.split(':').map(Number);
    return `${((h + 11) % 12) + 1}:${pad(m)} ${h < 12 ? 'AM' : 'PM'}`;
  }

  // Milliseconds left, split into whole days, hours, minutes and seconds.
  function split(ms) {
    const s = Math.max(0, Math.floor(ms / 1000));
    return { days: Math.floor(s / 86400), hours: Math.floor(s / 3600) % 24, minutes: Math.floor(s / 60) % 60, seconds: s % 60 };
  }

  // Where a countdown stands: still counting, the day has arrived, or the day is over.
  // Counts up to the second; a countdown never shows less than zero.
  function countdown(date, time, now) {
    const target = localMoment(date, time);
    const left = target - now;
    if (left > 0) return { state: 'counting', left: Math.ceil(left / 1000) * 1000, ...split(Math.ceil(left / 1000) * 1000) };
    const end = localMoment(addDays(date, 1), '00:00');
    return { state: now < end ? 'today' : 'past', left: 0, days: 0, hours: 0, minutes: 0, seconds: 0 };
  }

  // Countdown <-> link. Only well-formed values are read back.
  const NAME_MAX = 60;
  function shareQuery({ date, time, name }) {
    const q = new URLSearchParams();
    q.set('date', date);
    if (validTime(time) && time !== '00:00') q.set('time', time);
    const n = String(name || '').trim().slice(0, NAME_MAX);
    if (n) q.set('name', n);
    return `?${q.toString()}`;
  }
  function readQuery(search) {
    const q = new URLSearchParams(search || '');
    const date = q.get('date');
    if (!parseYmd(date)) return null;
    const time = validTime(q.get('time')) ? q.get('time') : '00:00';
    const name = String(q.get('name') || '').replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
    return { date, time, name };
  }

  // "1:02:03.4" style clock. Always hours for the stopwatch, minutes for timers.
  function stopwatchText(ms) {
    const t = Math.max(0, Math.floor(ms / 100));
    const tenths = t % 10, s = Math.floor(t / 10) % 60, m = Math.floor(t / 600) % 60, h = Math.floor(t / 36000);
    return `${pad(h)}:${pad(m)}:${pad(s)}.${tenths}`;
  }
  function timerText(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, sec = s % 60;
    return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
  }
  // Spoken form for screen readers: "12 minutes 5 seconds"
  function spoken(ms, tenths) {
    const t = Math.max(0, Math.floor(ms / 100));
    const h = Math.floor(t / 36000), m = Math.floor(t / 600) % 60, s = Math.floor(t / 10) % 60;
    const parts = [];
    if (h) parts.push(plural(h, 'hour'));
    if (m) parts.push(plural(m, 'minute'));
    parts.push(tenths ? `${s}.${t % 10} seconds` : plural(s, 'second'));
    return parts.join(' ');
  }

  // ── Pomodoro ───────────────────────────────────────────────────────────────
  const POMODORO = { focus: [5, 90, 25], short: [1, 30, 5], long: [5, 60, 15] };
  const ROUNDS = 4;

  // A whole number of minutes inside the allowed range, or null.
  function minutes(kind, value) {
    const [lo, hi] = POMODORO[kind];
    const n = Number(value);
    return Number.isInteger(n) && n >= lo && n <= hi ? n : null;
  }

  // The block after this one. A finished focus block adds to `done`; a skipped one doesn't.
  function nextBlock(b, finished) {
    if (b.kind === 'focus') {
      const done = b.done + (finished ? 1 : 0);
      return { kind: b.round >= ROUNDS ? 'long' : 'short', round: b.round, done };
    }
    return { kind: 'focus', round: b.kind === 'long' ? 1 : b.round + 1, done: b.done };
  }
  const blockLabel = (b) => (b.kind === 'focus' ? `Focus ${b.round} of ${ROUNDS}` : b.kind === 'short' ? 'Short break' : 'Long break');

  // ── Stopwatch laps ─────────────────────────────────────────────────────────
  // Indexes of the fastest and slowest laps; none until there are two laps.
  function lapMarks(laps) {
    if (laps.length < 2) return { fastest: -1, slowest: -1 };
    let fastest = 0, slowest = 0;
    laps.forEach((l, i) => { if (l < laps[fastest]) fastest = i; if (l > laps[slowest]) slowest = i; });
    if (laps[fastest] === laps[slowest]) return { fastest: -1, slowest: -1 };
    return { fastest, slowest };
  }

  const api = {
    DAY, MONTHS, WEEKDAYS, NAME_MAX, POMODORO, ROUNDS,
    pad, plural, parseYmd, daysInMonth, ymd, todayYmd, daysBetween, addDays, weekday, longDate, fullDate,
    weeksAndDays, countDays, addMonths, ageOn, nextOccurrence, validTime, localMoment, time12, split,
    countdown, shareQuery, readQuery, stopwatchText, timerText, spoken, minutes, nextBlock, blockLabel, lapMarks,
  };
  if (isNode) { module.exports = api; return; }

  // ── Browser helpers ────────────────────────────────────────────────────────
  // A segmented button group: [data-value] buttons, one pressed.
  api.segmented = function (group, onChange) {
    const btns = [...group.querySelectorAll('button[data-value]')];
    const set = (v) => btns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.value === v)));
    btns.forEach((b) => b.addEventListener('click', () => { set(b.dataset.value); onChange(b.dataset.value); }));
    return { set, get: () => (btns.find((b) => b.getAttribute('aria-pressed') === 'true') || {}).dataset?.value };
  };

  // Say something to screen readers through a polite live region.
  api.announce = function (el, text) { el.textContent = ''; setTimeout(() => { el.textContent = text; }, 60); };

  api.setError = function (el, msg) { el.textContent = msg || ''; el.hidden = !msg; };

  // A short three-note beep. Only ever called when the visitor turned sound on.
  let audio = null;
  api.unlockSound = function () {
    const Ctx = root.AudioContext || root.webkitAudioContext;
    if (!Ctx) return false;
    if (!audio) audio = new Ctx();
    if (audio.state === 'suspended') audio.resume();
    return true;
  };
  api.beep = function () {
    if (!api.unlockSound()) return;
    const t0 = audio.currentTime + 0.02;
    [0, 0.22, 0.44].forEach((dt) => {
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine'; o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, t0 + dt);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + dt + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dt + 0.16);
      o.connect(g).connect(audio.destination);
      o.start(t0 + dt); o.stop(t0 + dt + 0.18);
    });
  };

  // Re-run a tick when the tab comes back into view, since hidden tabs run timers slowly.
  api.onVisible = function (fn) { document.addEventListener('visibilitychange', () => { if (!document.hidden) fn(); }); };

  root.TimeTools = api;
})(typeof window !== 'undefined' ? window : globalThis);
