// Every Everyday Calculator, in homepage order. One source for the homepage cards,
// the "More everyday calculators" block on each page, the sitemap and llms.txt.
// Page text lives in _build/calculators/<slug>.mjs; behavior in calculators/<slug>/tool.js.

const svg = (inner) => `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${inner}</svg>`;

export const CALCULATORS = [
  {
    slug: 'percentage-calculator', priority: '0.8',
    name: 'Percentage Calculator',
    card: 'Work out 20% of a number, what percent one number is of another, or a % change.',
    llms: 'Three percentage questions on one page, answered live as you type: what is X% of Y, X is what percent of Y, and the percentage change from an old value to a new one (labelled "Up" or "Down"). Every answer shows the working in words, like "20% of 150 = 30". Handles a second number of 0 with a plain message instead of an error.',
    icon: svg('<line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>'),
  },
  {
    slug: 'tip-calculator', priority: '0.8',
    name: 'Tip Calculator',
    card: 'Work out the tip and the total, and split the bill between friends.',
    llms: 'Works out the tip on a bill, the total to pay and what each person owes, live as you type. Tip buttons for 15%, 18%, 20% (the default) and 25%, or a custom percentage. Split between 1 and 20 people. An optional "Round up the total" switch rounds the total up to the next whole dollar and shows the tip percentage that works out to. All amounts in dollars and cents.',
    icon: svg('<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>'),
  },
  {
    slug: 'unit-converter', priority: '0.8',
    name: 'Unit Converter',
    card: 'Convert length, weight and temperature: inches to cm, pounds to kg, °F to °C.',
    llms: 'Converts length (inches, feet, yards, miles, millimeters, centimeters, meters, kilometers), weight (ounces, pounds, grams, kilograms) and temperature (Fahrenheit, Celsius, Kelvin) on one page, live as you type, with a Swap button. Shows the conversion factor or formula under each answer. Uses the exact definitions (1 inch = 2.54 cm, 1 pound = 0.45359237 kg). Answers to 4 decimal places for length and weight and 1 for temperature, and it says so when a temperature is below absolute zero.',
    icon: svg('<path d="M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z"/><path d="m14.5 12.5 2-2"/><path d="m11.5 9.5 2-2"/><path d="m8.5 6.5 2-2"/><path d="m17.5 15.5 2-2"/>'),
  },
  {
    slug: 'loan-calculator', priority: '0.8',
    name: 'Loan Calculator',
    card: 'See the monthly payment, total paid and total interest on a loan or mortgage.',
    llms: 'Works out the monthly payment on a loan or mortgage with the standard amortization formula, plus the total paid, the total interest and the amount borrowed (loan amount minus an optional down payment), live as you type. Term in years or months. An optional extra monthly payment shows the new payoff time and the interest saved. Handles a 0% rate. An estimate for planning, not a quote or financial advice; a lender\'s payment may also include taxes, insurance and fees.',
    icon: svg('<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="8" y1="11" x2="8" y2="11.01"/><line x1="12" y1="11" x2="12" y2="11.01"/><line x1="16" y1="11" x2="16" y2="11.01"/><line x1="8" y1="15" x2="8" y2="15.01"/><line x1="12" y1="15" x2="12" y2="15.01"/><line x1="16" y1="15" x2="16" y2="18"/><line x1="8" y1="18" x2="12" y2="18"/>'),
  },
];

export const calculatorUrl = (t) => `/calculators/${t.slug}/`;
