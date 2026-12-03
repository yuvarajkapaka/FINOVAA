// Nine short lessons, in the order a beginner should take them.
// Each lesson has a few short sections, one real-life example, three key points and a three-question quiz.
// `answer` is the position of the right option (0 = first).

export const LESSONS = [
  {
    id: 1,
    emoji: '🛒',
    title: 'Needs vs wants',
    minutes: 3,
    summary: 'The first step to managing money: knowing what you must buy and what you would just like to buy.',
    sections: [
      {
        heading: 'What is a need?',
        text: 'A need is something you cannot live or work without: rent, basic food, electricity, medicine, getting to work.',
      },
      {
        heading: 'What is a want?',
        text: 'A want makes life nicer but you would be fine without it: eating out, a new phone, extra streaming apps, branded clothes.',
      },
      {
        heading: 'Why it matters',
        text: 'Wants are not bad. But when your pay goes up, it is easy to start treating wants as needs. People call this "lifestyle creep". Before you know it, you earn more but save nothing.',
      },
    ],
    example: {
      title: 'Rohan earns ₹40,000 a month',
      text: 'He spends ₹7,000 on food delivery. Cutting that in half saves ₹3,500 every month, or ₹42,000 a year, without touching rent or groceries.',
    },
    keyPoints: [
      'Needs keep you alive and working. Wants make life more fun.',
      'Watch out for wants that slowly start to feel like needs.',
      'Try the 2-day rule: wait 48 hours before buying any want above ₹1,000.',
    ],
    quiz: [
      {
        question: 'Which of these is a need?',
        options: ['Three streaming subscriptions', 'Basic groceries', 'Dinner at a fancy restaurant', 'The newest phone'],
        answer: 1,
        why: 'You need food to live. The others are nice to have, so they are wants.',
      },
      {
        question: 'What is "lifestyle creep"?',
        options: [
          'Saving more every time you get a raise',
          'Spending more on wants every time you earn more',
          'A sudden medical bill',
          'Moving money to a fixed deposit',
        ],
        answer: 1,
        why: 'Lifestyle creep is when your spending quietly rises with your pay, so your savings never grow.',
      },
      {
        question: 'How does the 2-day rule help?',
        options: [
          'It makes you pay bills within 2 days',
          'Waiting 2 days shows whether you really want the thing',
          'It doubles your reward points',
          'It gets you a discount',
        ],
        answer: 1,
        why: 'Most impulse buys feel less exciting after a short wait, so you only buy what you truly value.',
      },
    ],
  },
  {
    id: 2,
    emoji: '🧮',
    title: 'A simple budget',
    minutes: 4,
    summary: 'A budget is just a plan for your money. The 50/30/20 rule makes it easy.',
    sections: [
      {
        heading: 'The 50/30/20 rule',
        text: 'Split your monthly pay into three parts: 50% for needs, 30% for wants, and 20% for saving and investing. It is a guide, not a strict law.',
      },
      {
        heading: 'Pay yourself first',
        text: 'Move your 20% into savings the day your pay arrives, before you spend anything. If you wait for "whatever is left", there is usually nothing left.',
      },
      {
        heading: 'Track for one month',
        text: 'Write down every expense for 30 days. Most people find small leaks, like ₹100 here and ₹200 there, that add up to thousands.',
      },
    ],
    example: {
      title: 'Priya earns ₹60,000 a month',
      text: '₹30,000 goes to needs (rent, food, bills), ₹18,000 to wants (outings, gym, shopping), and ₹12,000 to savings on the 1st of every month, automatically.',
    },
    keyPoints: [
      '50% needs, 30% wants, 20% savings is a great starting point.',
      'Save first, then spend what is left, not the other way round.',
      'Tracking your spending for a month shows where money leaks.',
    ],
    quiz: [
      {
        question: 'In the 50/30/20 rule, what is the 20% for?',
        options: ['Weekend shopping', 'Rent and bills', 'Saving and investing', 'Holidays'],
        answer: 2,
        why: 'The 20% part is for your future: savings, your emergency fund and investments.',
      },
      {
        question: 'What does "pay yourself first" mean?',
        options: [
          'Buy yourself a treat on payday',
          'Move money into savings as soon as you get paid',
          'Pay your friends back first',
          'Ask for a raise',
        ],
        answer: 1,
        why: 'Saving first means your future gets paid before your wants do.',
      },
      {
        question: 'Someone earns ₹50,000. About how much should go to needs?',
        options: ['₹10,000', '₹15,000', '₹25,000', '₹40,000'],
        answer: 2,
        why: '50% of ₹50,000 is ₹25,000.',
      },
    ],
  },
  {
    id: 3,
    emoji: '🛟',
    title: 'Your emergency fund',
    minutes: 3,
    summary: 'A safety net of money kept aside only for surprises, so one bad day does not become a bad year.',
    sections: [
      {
        heading: 'What is it?',
        text: 'An emergency fund is money you keep aside only for real surprises: losing your job, a medical bill, an urgent repair.',
      },
      {
        heading: 'How much?',
        text: 'Aim for 3 to 6 months of your basic living costs. If you spend ₹20,000 a month on needs, aim for ₹60,000 to ₹1,20,000. Start small and build up.',
      },
      {
        heading: 'Where to keep it',
        text: 'Somewhere safe that you can reach quickly, like a savings account or a fixed deposit you can break. Not in shares, because they might be down exactly when you need the money.',
      },
    ],
    example: {
      title: 'Ananya\'s laptop breaks',
      text: 'The repair costs ₹15,000. Because she has an emergency fund, she pays it without borrowing, using a credit card, or selling investments at a bad time.',
    },
    keyPoints: [
      'An emergency fund is for surprises only, not for sales or holidays.',
      'Aim for 3 to 6 months of basic costs.',
      'Build it before you start investing.',
    ],
    quiz: [
      {
        question: 'Which is a good reason to use your emergency fund?',
        options: ['A festival sale', 'A sudden hospital bill', 'A new gaming console', 'A weekend trip'],
        answer: 1,
        why: 'Emergency funds are only for real, unexpected problems like a hospital bill.',
      },
      {
        question: 'Your needs cost ₹20,000 a month. A good emergency fund is about…',
        options: ['₹5,000', '₹10,000', '₹60,000 to ₹1,20,000', '₹10,00,000'],
        answer: 2,
        why: '3 to 6 months × ₹20,000 = ₹60,000 to ₹1,20,000.',
      },
      {
        question: 'Why not keep your emergency fund in shares?',
        options: [
          'Shares are illegal',
          'Shares might be down right when you need the money',
          'Shares never grow',
          'Banks do not allow it',
        ],
        answer: 1,
        why: 'Share prices go up and down. An emergency fund has to be there in full, at any moment.',
      },
    ],
  },
  {
    id: 4,
    emoji: '🌱',
    title: 'Saving vs investing',
    minutes: 4,
    summary: 'Saving keeps money safe. Investing helps it grow. You need both, for different jobs.',
    sections: [
      {
        heading: 'Saving',
        text: 'Saving means keeping money somewhere safe, like a bank account. It barely grows, but it is there when you need it. Use it for short-term goals and emergencies.',
      },
      {
        heading: 'Investing',
        text: 'Investing means buying something that can grow in value, like a piece of a company or a fund. It can grow much more than savings, but its value goes up and down along the way.',
      },
      {
        heading: 'Which money goes where?',
        text: 'Money you need within 2 to 3 years: save it. Money you will not touch for 5 years or more: think about investing it.',
      },
    ],
    example: {
      title: 'Two goals, two choices',
      text: 'Arjun wants a bike in 1 year, so he saves for it. He also wants money for when he is 40, so he invests a little every month for that.',
    },
    keyPoints: [
      'Saving is for safety and short-term goals.',
      'Investing is for long-term growth.',
      'The sooner you need the money, the safer it should be.',
    ],
    quiz: [
      {
        question: 'You need ₹20,000 for a course in 6 months. Best place for it?',
        options: ['Small company shares', 'A safe savings account', 'Gold', 'Lend it to a friend'],
        answer: 1,
        why: 'Money you need soon should be kept safe, not exposed to ups and downs.',
      },
      {
        question: 'What is the main reason to invest?',
        options: ['To never lose money', 'To grow money over a long time', 'To pay bills', 'To avoid saving'],
        answer: 1,
        why: 'Investing is about long-term growth. It does come with ups and downs.',
      },
      {
        question: 'Which is TRUE?',
        options: [
          'Investments always go up',
          'Savings grow faster than investments',
          'Investments can go down for a while',
          'You only need one of the two',
        ],
        answer: 2,
        why: 'Investment values move up and down. That is the price of better long-term growth.',
      },
    ],
  },
  {
    id: 5,
    emoji: '🎈',
    title: 'Why prices go up',
    minutes: 3,
    summary: 'Inflation means ₹100 buys a little less every year. Here is why that matters for your savings.',
    sections: [
      {
        heading: 'What is inflation?',
        text: 'Inflation is prices slowly rising over time. A samosa that cost ₹10 a few years ago might cost ₹20 today.',
      },
      {
        heading: 'Why it matters',
        text: 'If prices rise 6% a year and your money grows only 3%, you are getting poorer, even though the number in your account goes up.',
      },
      {
        heading: 'What you can do',
        text: 'Keep your emergency fund safe, but let long-term money grow faster than prices by investing it wisely.',
      },
    ],
    example: {
      title: '₹1,00,000 under the mattress',
      text: 'With 6% inflation, after 10 years that ₹1,00,000 only buys what about ₹56,000 buys today. The cash did not change, but its power did.',
    },
    keyPoints: [
      'Inflation means things cost more over time.',
      'Money that is not growing is slowly losing value.',
      'To beat inflation, long-term money needs to grow faster than prices.',
    ],
    quiz: [
      {
        question: 'Inflation means…',
        options: ['Prices go down', 'Prices go up over time', 'Your salary doubles', 'Banks close'],
        answer: 1,
        why: 'Inflation is the general rise in prices over time.',
      },
      {
        question: 'Prices rise 6% a year. Your savings grow 3%. What happens?',
        options: ['You get richer', 'Nothing changes', 'Your money buys less over time', 'Your money doubles'],
        answer: 2,
        why: 'Your money grows slower than prices, so each rupee buys less.',
      },
      {
        question: 'Which money is hurt most by inflation?',
        options: ['Cash kept at home for years', 'An index fund held for 10 years', 'Gold', 'Government bonds'],
        answer: 0,
        why: 'Cash at home earns nothing, so inflation slowly shrinks what it can buy.',
      },
    ],
  },
  {
    id: 6,
    emoji: '❄️',
    title: 'Growth on growth',
    minutes: 4,
    summary: 'Compounding: when your money earns money, and then that money earns money too. Time is the secret.',
    sections: [
      {
        heading: 'Simple vs compound',
        text: 'Simple growth: you earn on the money you first put in. Compound growth: you also earn on what you already earned. It is like a snowball rolling downhill.',
      },
      {
        heading: 'Time does the heavy lifting',
        text: 'At first the difference is tiny. After 10, 20, 30 years it becomes huge. Starting early matters more than starting big.',
      },
      {
        heading: 'The rule of 72',
        text: 'Divide 72 by the yearly growth rate to see roughly how many years it takes to double your money. At 8% a year: 72 ÷ 8 = about 9 years.',
      },
    ],
    example: {
      title: 'Meera vs Kabir',
      text: 'Meera invests ₹2,000 a month from age 25. Kabir invests the same from age 35. At 10% growth, by 60 Meera has about ₹76 lakh and Kabir about ₹27 lakh. Same monthly amount, ten extra years.',
    },
    keyPoints: [
      'Compounding means earning on your earnings.',
      'Starting early is the biggest advantage you can have.',
      'Rule of 72: 72 ÷ growth rate = years to double.',
    ],
    quiz: [
      {
        question: 'Compound growth means…',
        options: [
          'Earning only on what you first put in',
          'Earning on your money and on past earnings too',
          'Paying a fee every year',
          'Getting a loan',
        ],
        answer: 1,
        why: 'With compounding, your earnings start earning too, like a growing snowball.',
      },
      {
        question: 'Money grows 12% a year. Roughly how long to double?',
        options: ['2 years', '6 years', '12 years', '24 years'],
        answer: 1,
        why: '72 ÷ 12 = 6 years.',
      },
      {
        question: 'What gives compounding the most power?',
        options: ['Checking prices every day', 'Lots of time', 'Changing funds often', 'Luck'],
        answer: 1,
        why: 'The longer you leave money to grow, the bigger the snowball gets.',
      },
    ],
  },
  {
    id: 7,
    emoji: '🎢',
    title: 'Risk and reward',
    minutes: 4,
    summary: 'Investments that can grow more can also fall more. Learn to match risk to your goal.',
    sections: [
      {
        heading: 'What is risk?',
        text: 'Risk is how much the value of something can go up and down. A fixed deposit barely moves. A small company\'s shares can jump 30% up or down in a year.',
      },
      {
        heading: 'Reward comes with risk',
        text: 'There is no free lunch. If something promises high growth with no risk, be very suspicious. It is probably a scam.',
      },
      {
        heading: 'Match risk to time',
        text: 'Short goal (under 3 years): low risk. Long goal (5+ years): you can handle some ups and downs, because you have time to wait for prices to recover.',
      },
    ],
    example: {
      title: 'The "double your money" message',
      text: 'A WhatsApp message promises to double your money in 30 days, "guaranteed". Real investments do not work like that. High returns always come with real risk, and guarantees like this are a classic sign of fraud.',
    },
    keyPoints: [
      'Higher possible growth always means higher risk.',
      '"High returns, no risk, guaranteed" is a red flag.',
      'The longer your goal, the more risk you can handle.',
    ],
    quiz: [
      {
        question: 'Which is usually the LOWEST risk?',
        options: ['Small company shares', 'Bank fixed deposit', 'A friend\'s new business', 'Crypto coins'],
        answer: 1,
        why: 'A fixed deposit pays a set amount and barely moves in value.',
      },
      {
        question: 'Someone promises "30% a month, zero risk". This is most likely…',
        options: ['A great deal', 'A scam', 'A government bond', 'Normal'],
        answer: 1,
        why: 'High returns never come without risk. Guaranteed huge returns are a classic scam sign.',
      },
      {
        question: 'For a goal 10 years away, you can…',
        options: [
          'Only use cash',
          'Accept some ups and downs for more growth',
          'Never invest',
          'Put everything in one small company',
        ],
        answer: 1,
        why: 'With lots of time, you can ride out dips and benefit from long-term growth.',
      },
    ],
  },
  {
    id: 8,
    emoji: '🧺',
    title: 'Types of investments',
    minutes: 4,
    summary: 'Fixed deposits, bonds, index funds and gold, explained in one sentence each.',
    sections: [
      {
        heading: 'Fixed deposit (FD)',
        text: 'You lend money to a bank for a set time and it pays you a fixed rate. Very safe, slow growth.',
      },
      {
        heading: 'Bonds',
        text: 'You lend money to the government or a company. They pay you interest and return your money later. Government bonds are very safe.',
      },
      {
        heading: 'Shares and index funds',
        text: 'A share is a tiny piece of a company. An index fund buys pieces of many big companies at once, so you do not have to pick winners. Low cost, good for beginners.',
      },
      {
        heading: 'Gold',
        text: 'Often holds its value when other things fall. Good as a small part of your mix, not the whole thing.',
      },
    ],
    example: {
      title: 'A beginner\'s mix',
      text: 'Sana keeps her emergency fund in an FD, puts most of her long-term money in an index fund every month, and keeps a small slice in gold.',
    },
    keyPoints: [
      'FDs and government bonds: safe, slow and steady.',
      'Index funds: own many companies at once, great for the long term.',
      'Gold: a balancer, best kept to a small part of your money.',
    ],
    quiz: [
      {
        question: 'An index fund…',
        options: [
          'Owns one single company',
          'Owns small pieces of many companies',
          'Is a type of loan',
          'Is always risk-free',
        ],
        answer: 1,
        why: 'An index fund spreads your money across many companies, like the top 50.',
      },
      {
        question: 'When you buy a bond, you are…',
        options: ['Buying a company', 'Lending money', 'Buying gold', 'Opening a shop'],
        answer: 1,
        why: 'A bond is a loan you give. You get interest in return.',
      },
      {
        question: 'Why keep a little gold?',
        options: [
          'It always doubles',
          'It often holds up when other investments fall',
          'It pays monthly interest',
          'Banks require it',
        ],
        answer: 1,
        why: 'Gold often moves differently from shares, which balances your mix.',
      },
    ],
  },
  {
    id: 9,
    emoji: '🧘',
    title: 'Spread out and stay calm',
    minutes: 4,
    summary: 'Do not put all your eggs in one basket, and do not panic when prices drop.',
    sections: [
      {
        heading: 'Spread your money',
        text: 'If all your money is in one place and it falls, you fall with it. Spreading money across different types means one bad apple cannot ruin everything. This is called "diversifying".',
      },
      {
        heading: 'Prices will drop. That is normal.',
        text: 'Markets fall every few years, sometimes by 20% or more. They have always recovered over time. A loss is only real if you sell.',
      },
      {
        heading: 'Panic selling',
        text: 'Selling in fear after a fall locks in your loss and makes you miss the recovery. Investing a fixed amount every month, through good times and bad, beats trying to guess the market.',
      },
    ],
    example: {
      title: 'The 2020 drop',
      text: 'In March 2020, Indian shares fell nearly 38% in weeks. People who sold in panic locked in big losses. People who stayed invested were back to even within about a year, and higher after that.',
    },
    keyPoints: [
      'Diversify: spread money across different types of investments.',
      'Drops are normal. A loss is only real when you sell.',
      'Invest regularly and calmly. Do not try to guess the market.',
    ],
    quiz: [
      {
        question: 'What does "diversify" mean?',
        options: [
          'Put everything in your favourite fund',
          'Spread money across different investments',
          'Sell when prices drop',
          'Keep all money in cash',
        ],
        answer: 1,
        why: 'Diversifying means spreading out so one bad investment cannot sink you.',
      },
      {
        question: 'Your index fund drops 15%. You do not need the money for 8 years. Best move?',
        options: ['Sell everything now', 'Stay calm and keep investing', 'Borrow to buy more', 'Stop all saving'],
        answer: 1,
        why: 'With a long time ahead, drops are normal. Staying the course lets you catch the recovery.',
      },
      {
        question: 'When does a fall in price become a real loss?',
        options: ['Immediately', 'When you sell', 'Never', 'After one day'],
        answer: 1,
        why: 'Until you sell, it is only a loss on paper. Prices can recover.',
      },
    ],
  },
];

export function findLesson(id) {
  return LESSONS.find((lesson) => lesson.id === Number(id));
}
