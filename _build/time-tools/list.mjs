// Every Time tool, in homepage order. One source for the homepage cards,
// the "More time tools" block on each page, the sitemap and llms.txt.
// Page text lives in _build/time-tools/<slug>.mjs; behavior in time-tools/<slug>/tool.js.

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const TIME_TOOLS = [
  {
    slug: 'countdown-timer', priority: '0.8',
    name: 'Countdown Timer',
    card: 'Count down to Christmas, a birthday or any date, and share the link.',
    llms: 'Count down to any date and time, with an optional event name, showing days, hours, minutes and seconds live. Presets for Christmas, New Year\'s Day, Valentine\'s Day and Halloween pick the next one. "Copy link" puts the date, time and name in the URL so others see the same countdown. Uses the visitor\'s own time zone. Runs while the page is open.',
    icon: svg('<circle cx="12" cy="13" r="8"/><polyline points="12 9 12 13 14 15"/><line x1="5" y1="3" x2="2" y2="6"/><line x1="22" y1="6" x2="19" y2="3"/>'),
  },
  {
    slug: 'pomodoro-timer', priority: '0.8',
    name: 'Pomodoro Timer',
    card: 'Focus for 25 minutes, break for 5. All three lengths adjustable.',
    llms: 'A Pomodoro focus timer: 25-minute focus blocks, 5-minute short breaks and a 15-minute long break after every 4 focus blocks, all adjustable (focus 5 to 90 minutes, short break 1 to 30, long break 5 to 60). Start, Pause, Reset and Skip, a count of focus blocks done, and an optional finish beep that is off by default. Nothing is saved; it runs while the page is open.',
    icon: svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>'),
  },
  {
    slug: 'date-calculator', priority: '0.8',
    name: 'Date Calculator',
    card: 'Days between two dates, add or subtract days, or work out an age.',
    llms: 'Three date questions on one page: the number of days between two dates (also in weeks and days, optionally counting both dates), the date a number of days (1 to 10,000) before or after a start date, and someone\'s age on a date in years, months and days. Every date answer names the weekday. Uses the visitor\'s own time zone.',
    icon: svg('<rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>'),
  },
  {
    slug: 'stopwatch', priority: '0.8',
    name: 'Stopwatch',
    card: 'Start, pause and record laps, in tenths of a second.',
    llms: 'An online stopwatch with Start, Pause, Lap and Reset, showing hours, minutes, seconds and tenths, and counting past an hour. Each lap adds a row with the lap time and the total, and the fastest and slowest laps are labelled. No sound and nothing saved; it runs while the page is open.',
    icon: svg('<line x1="10" y1="2" x2="14" y2="2"/><line x1="12" y1="14" x2="15" y2="11"/><circle cx="12" cy="14" r="8"/>'),
  },
];

export const timeToolUrl = (t) => `/time-tools/${t.slug}/`;
