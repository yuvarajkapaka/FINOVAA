// "What would you do?" challenges: real-life money moments. Pick a choice and see how it plays out.
// Every choice is rated:  great = a strong habit,  okay = works but has a cost,  risky = likely to hurt you.
// These are practice only. They never change the money in your account.

export const RATINGS = {
  great: { label: 'Great choice', points: 5 },
  okay: { label: 'Okay choice', points: 3 },
  risky: { label: 'Risky choice', points: 1 },
};

export const CHALLENGES = [
  {
    id: 'phone-breaks',
    emoji: '📱',
    title: 'Your phone breaks',
    story: 'Your phone stops working. You need it for work, and a repair costs ₹8,000. You need to pay today.',
    question: 'How do you pay for it?',
    choices: [
      {
        id: 'emergency',
        text: 'Use money from my emergency fund',
        rating: 'great',
        outcome: 'Phone fixed, no stress. Your everyday money is untouched and your investments keep growing.',
        why: 'This is exactly what an emergency fund is for. Just remember to refill it over the next few months.',
      },
      {
        id: 'cash',
        text: 'Pay from my everyday spending money',
        rating: 'okay',
        outcome: 'Phone fixed, but money is tight for the rest of the month.',
        why: 'Fine if you have plenty left. If it leaves you close to zero, one more surprise could push you into debt.',
      },
      {
        id: 'sell',
        text: 'Sell some of my investments',
        rating: 'risky',
        outcome: 'Phone fixed, but you sold investments at whatever price they were at today, maybe at a loss.',
        why: 'Investments are for the long term. Selling them for emergencies interrupts their growth. That is why an emergency fund comes first.',
      },
    ],
  },
  {
    id: 'credit-card-bill',
    emoji: '💳',
    title: 'The credit card bill',
    story: 'Your credit card bill is ₹15,000. The app says you can pay just the "minimum due" of ₹750 and pay the rest later.',
    question: 'What do you pay?',
    choices: [
      {
        id: 'full',
        text: 'Pay the full ₹15,000 now',
        rating: 'great',
        outcome: 'You pay zero interest. The card stays a free, convenient tool.',
        why: 'Paying the full bill every month is the golden rule of credit cards.',
      },
      {
        id: 'part',
        text: 'Pay ₹10,000 now and stop using the card until it is cleared',
        rating: 'okay',
        outcome: 'You pay some interest on the ₹5,000 left over, but you clear it fast.',
        why: 'Not perfect, but stopping new spending and clearing it quickly limits the damage.',
      },
      {
        id: 'minimum',
        text: 'Pay only the ₹750 minimum',
        rating: 'risky',
        outcome: 'The rest grows at around 40% interest a year. Months later you still owe nearly everything.',
        why: 'The minimum-due trap is one of the most expensive mistakes in personal finance. Card interest is very high.',
      },
    ],
  },
  {
    id: 'market-drops',
    emoji: '📉',
    title: 'The market drops',
    story: 'The news is scary: shares have fallen 18% this month. Your investments are down too. You will not need this money for 7 years.',
    question: 'What do you do?',
    choices: [
      {
        id: 'stay',
        text: 'Stay calm and keep investing as usual',
        rating: 'great',
        outcome: 'Prices recover over the next year or two. Because you kept buying while prices were low, you come out ahead.',
        why: 'Drops are a normal part of investing. Staying the course is what long-term investors do.',
      },
      {
        id: 'pause',
        text: 'Stop adding money for a while, but do not sell',
        rating: 'okay',
        outcome: 'Your investments recover, but you missed the chance to buy while prices were low.',
        why: 'Not selling is the important part, so this is fine. Continuing to invest would have been even better.',
      },
      {
        id: 'sell-all',
        text: 'Sell everything before it falls further',
        rating: 'risky',
        outcome: 'You lock in an 18% loss. When prices recover, you are not there to benefit.',
        why: 'A loss on paper only becomes real when you sell. Panic selling is the most common investing mistake.',
      },
    ],
  },
  {
    id: 'bonus',
    emoji: '🎁',
    title: 'Surprise bonus',
    story: 'Great news: your company gives you a ₹25,000 bonus! Your emergency fund is half full.',
    question: 'What do you do with it?',
    choices: [
      {
        id: 'split',
        text: 'Split it: some to the emergency fund, some invested, a little for a treat',
        rating: 'great',
        outcome: 'Your safety net is stronger, your future money is growing, and you enjoyed some of it too.',
        why: 'A balanced split makes progress on several goals at once, and enjoying a little makes the habit easier to keep.',
      },
      {
        id: 'invest-all',
        text: 'Invest all of it',
        rating: 'okay',
        outcome: 'Your investments get a nice boost, but your emergency fund is still only half full.',
        why: 'Investing is good, but it is safer to fill your emergency fund first.',
      },
      {
        id: 'spend-all',
        text: 'Spend it all on a new gadget',
        rating: 'risky',
        outcome: 'Fun for a few weeks, but your money situation is exactly where it was before.',
        why: 'Treating yourself is fine, but spending 100% of a windfall misses a rare chance to get ahead.',
      },
    ],
  },
  {
    id: 'too-good',
    emoji: '🚩',
    title: 'Too good to be true?',
    story: 'A friend forwards a message: "Join our scheme and double your money in 30 days. 100% guaranteed!" Lots of people in the group say they have made money.',
    question: 'What do you do?',
    choices: [
      {
        id: 'no',
        text: 'Say no. Guaranteed huge returns are a scam sign.',
        rating: 'great',
        outcome: 'A few weeks later, the group goes silent and people lose their money. Yours is safe.',
        why: 'Real investments never guarantee huge returns. Only use SEBI-registered platforms, and be extra careful when someone pushes you to act fast.',
      },
      {
        id: 'small',
        text: 'Put in just ₹2,000 to test it',
        rating: 'risky',
        outcome: 'You may even see a small "profit" at first, a common trick to make you invest more. Then it disappears.',
        why: 'Scams often pay out small amounts early to build trust. Even small amounts encourage the scheme.',
      },
      {
        id: 'big',
        text: 'Put in all my savings. Doubling sounds amazing!',
        rating: 'risky',
        outcome: 'The scheme collapses. Your savings are gone.',
        why: 'If something sounds too good to be true, it almost always is.',
      },
    ],
  },
];

export function findChallenge(id) {
  return CHALLENGES.find((challenge) => challenge.id === id);
}
