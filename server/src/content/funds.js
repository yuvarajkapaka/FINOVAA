// The five practice funds you can invest in. They are made up, but they behave like the real thing:
// safe ones grow slowly and steadily, risky ones can grow faster but jump up and down a lot.

export const FUNDS = [
  {
    id: 'fixed-deposit',
    name: 'Bank Fixed Deposit',
    short: 'FD',
    color: '#0E9F76',
    risk: 1,
    what: 'You lend money to a bank for a while. The bank pays you a fixed extra amount for it.',
    goodFor: 'Money you want to keep safe and still grow a little.',
    watchOut: 'Grows slowly. Over many years, rising prices can eat most of the gain.',
    startPrice: 100,
    growth: 0.0055, // grows about 0.55% each month
    swing: 0, // never moves up and down
    speed: 0,
    phase: 0,
  },
  {
    id: 'government-bonds',
    name: 'Government Bonds',
    short: 'Bonds',
    color: '#3D8BFD',
    risk: 1,
    what: 'You lend money to the government. It pays you interest and gives the money back later.',
    goodFor: 'Steady, low-worry growth. Very unlikely to lose money.',
    watchOut: 'Prices wiggle a little when interest rates change.',
    startPrice: 1000,
    growth: 0.006,
    swing: 0.008,
    speed: 0.5,
    phase: 0.3,
  },
  {
    id: 'top-50',
    name: 'Top 50 Companies',
    short: 'Index fund',
    color: '#7C6CF2',
    risk: 2,
    what: 'One fund that owns a small piece of the 50 biggest companies. When they do well, so do you.',
    goodFor: 'Long-term growth (5+ years) without picking single companies.',
    watchOut: 'Can drop for months at a time. Patience is the key.',
    startPrice: 200,
    growth: 0.009,
    swing: 0.05,
    speed: 0.95,
    phase: 0,
  },
  {
    id: 'gold',
    name: 'Gold',
    short: 'Gold',
    color: '#E0A526',
    risk: 2,
    what: 'Digital gold. You own gold without keeping it at home.',
    goodFor: 'Balancing your other investments. Gold often rises when shares fall.',
    watchOut: 'Does not pay interest, and can stay flat for years.',
    startPrice: 65,
    growth: 0.007,
    swing: 0.06,
    speed: 0.8,
    phase: 2.2,
  },
  {
    id: 'small-companies',
    name: 'Small Companies',
    short: 'Small-cap fund',
    color: '#E5604A',
    risk: 3,
    what: 'Owns pieces of small, young companies that could grow big, or could struggle.',
    goodFor: 'A small slice of your money that you will not need for many years.',
    watchOut: 'Big ups and big downs. Never put money you might need soon here.',
    startPrice: 50,
    growth: 0.013,
    swing: 0.11,
    speed: 1.3,
    phase: 0.6,
  },
];

export const RISK_LABELS = { 1: 'Low risk', 2: 'Medium risk', 3: 'High risk' };

export function findFund(id) {
  return FUNDS.find((fund) => fund.id === id);
}

// The price of a fund in a given game month. It's a simple formula, so the same month always
// gives the same price: a steady upward trend plus a wave for the ups and downs.
export function priceAt(fund, month) {
  const t = month - 1; // months before 1 give the "past" prices shown in charts
  const wave = fund.swing * (Math.sin(t * fund.speed + fund.phase) - Math.sin(fund.phase));
  const multiplier = Math.max(0.5, 1 + fund.growth * t + wave);
  return Math.round(fund.startPrice * multiplier * 100) / 100;
}
