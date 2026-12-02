// ── Featured tools on the homepage ──────────────────────────────────────────
// Change this list to change the featured tools. Seasonal tools go here.
//
// December 2026: Secret Santa Generator and Countdown Timer are the seasonal
// pair. After Christmas, swap them out and feature the next seasonal tool in
// their place (for example, the Date Calculator for New Year's resolutions).
//
// Each entry is a tool page path. The card (icon, name and one-line description)
// is copied from that tool's existing card on the homepage, so there's nothing
// else to edit. Then run: node _build/build-featured.mjs (build-kitchen.mjs runs
// it too) to update the homepage.
export const FEATURED = [
  '/tools/secret-santa-generator/', // seasonal: December
  '/time-tools/countdown-timer/', // seasonal: December
  '/pdf-tools/merge-pdf/',
  '/calculators/tip-calculator/',
  '/tools/spin-the-wheel/',
  '/kitchen/cups-to-grams/',
];
