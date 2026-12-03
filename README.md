# FINOVA: learn money by doing

FINOVA is a money-learning game. You get **₹1,00,000 of pretend money** and practise with it:

| Page        | What you do there |
| ----------- | ----------------- |
| **Home**    | See all your money in one place, your Money Skills score, what to do next, and your **badges**. |
| **Money**   | Add income, record spending, and put money into **savings jars** (an Emergency fund jar is ready for you). Set a **monthly plan**: salary, bills and an auto-save into a jar, shown against the 50/30/20 guide. |
| **Invest**  | Try five practice funds, from a safe Fixed Deposit to risky Small Companies. **Skip ahead a month or a whole year** to see prices move. A **"What if?" calculator** shows how saving a little every month grows over the years. |
| **Learn**   | Nine 3-minute lessons in plain words, each with a 3-question quiz. |
| **Choices** | "What would you do?" real-life money moments, rated **Great / Okay / Risky**. |
| **Ask**     | Ask the money coach anything. Each answer suggests follow-up questions you can tap. |

Any money word on screen is underlined. Tap it to see what it means. Money boxes add Indian commas as you type and say big amounts in words ("1,50,000 = 1.5 lakh").

FINOVA has **light and dark mode** (it follows your device until you choose), and it can be **installed as an app** on phones and computers. Look for "Install app" in the menu.

> Everything is pretend. FINOVA never touches real money and is not financial advice.

---

## Run it

You need **Node.js 22.13 or newer** (it uses Node's built-in SQLite).

```bash
npm run install:all   # install everything (first time only)

npm run dev:server    # terminal 1: API on http://localhost:5000
npm run dev:client    # terminal 2: app on http://localhost:3000
```

Open http://localhost:3000.

Run the backend tests with `npm test`.

---

## How it's built

```
client/                 React 19 + Vite + Tailwind CSS 4 + Motion
  src/
    App.jsx             page layout + navigation
    lib/store.jsx       app state: data from the server, toasts, current page
    lib/api.js          talks to the server
    lib/glossary.js     the plain-language explanations for underlined words
    pages/              one file per page (Home, Money, Invest, Learn, Choices, Ask)
    components/ui/      buttons, dialogs, charts, animated numbers…

server/                 Node + Express + SQLite
  src/
    app.js              sets up the API
    db.js               the database (6 small tables)
    config.js           settings (all can be changed with environment variables)
    content/            lessons, challenges and funds, written in plain language
    features/           one file per feature: its routes and logic together
  test/api.test.js      tests for every feature
```

### The one idea that keeps it simple

`GET /api/state` returns **everything** the app shows. Every action (add money, invest, finish a quiz…) replies with a short message **plus the fresh state**, so the screen is always correct without extra requests.

### API

| Action | Request |
| --- | --- |
| Get everything | `GET /api/state` |
| Add income / record spending | `POST /api/money/income` · `POST /api/money/spend` with `{ amount, note }` |
| New jar · edit · delete | `POST /api/goals` `{ name, target, emoji }` · `PATCH /api/goals/:id` · `DELETE /api/goals/:id` |
| Move money into / out of a jar | `POST /api/goals/:id/add` · `POST /api/goals/:id/take` with `{ amount }` |
| Invest / take money out | `POST /api/invest/:fundId/buy` `{ amount }` · `POST /api/invest/:fundId/sell` `{ amount }` or `{ all: true }` |
| Skip ahead (pays salary and bills, runs auto-save, moves prices) | `POST /api/next-month` (optional `{ months: 1–12 }`) |
| Change the monthly plan | `PATCH /api/plan` with `{ salary, bills, autosave, autosaveGoalId }` |
| Read a lesson | `GET /api/lessons/:id` (quiz answers hidden) |
| Check one answer · finish quiz | `POST /api/lessons/:id/check` `{ question, choice }` · `POST /api/lessons/:id/finish` `{ answers }` |
| Read / answer a challenge | `GET /api/challenges/:id` · `POST /api/challenges/:id` `{ choiceId }` |
| Ask the coach | `POST /api/coach` `{ question }` |
| Start over | `POST /api/reset` |

Mistakes (like spending more than you have) return status `400` with a friendly `{ error }` message that the app shows as-is.

### Money Skills score (0–100)

Points come from **habits, not wealth**. Having more money never raises your score.

| Part | Points | How to earn them |
| --- | --- | --- |
| Saving | 24 | Fill the Emergency fund jar (16), save toward your own jars (8) |
| Learning | 36 | 4 per lesson, based on your best quiz result |
| Choices | 25 | 5 per challenge: Great 5, Okay 3, Risky 1 |
| Investing | 15 | First investment (5), own 3+ funds (5), keep high-risk under half (5) |

### Loading and errors

Each page's code loads only when needed (then the rest load quietly in the background), so the app opens faster. While a page loads you see a page-shaped skeleton, and if a page ever crashes you get a friendly "This page hit a snag" screen with *Try again* and *Go home*, not a blank screen (`components/PageStates.jsx`).

### Monthly plan

Every time a month passes (`server/src/features/plan.js`):
1. Your **salary** is paid into your spending money.
2. Your **bills** are paid. If spending money runs out, your **Emergency fund jar covers the rest**. If that runs out too, you were short that month.
3. Your **auto-save** moves into the jar you chose ("pay yourself first"), if you can afford it. It never overfills a jar: once the jar reaches its goal, auto-save pauses and asks you to pick a new one.
4. Fund prices move.

Skipping a whole year writes one activity line per kind (for example "Salary × 12 months"), so the list stays readable.

### Badges

Ten small achievements (First save, Safety net, Perfect quiz, Patient investor…) are worked out from your progress in `server/src/features/state.js`. When one unlocks, the app shows a special pop-up with a little confetti.

### Fund prices

Prices come from a simple formula (steady growth plus a wave for ups and downs), so the same month always gives the same price. Safe funds barely wiggle; risky ones swing a lot. See `server/src/content/funds.js`.

### The coach

The coach doesn't use any AI model or outside service. It has built-in answers for common beginner questions (emergency funds, budgeting, risk, compound growth, scams…), and they use your own numbers, for example "How am I doing?". To teach it something new, add a topic to `TOPICS` in `server/src/features/coach.js`.

### Motion

The app uses the [Motion](https://motion.dev) library. Each animation has a job: showing what changed, where something came from, or confirming an action.

| What you see | Why it's there | Where |
| --- | --- | --- |
| Soft colour glows drift behind the app, change colour per page, lean towards the cursor and move with scrolling | Gives each page its own mood and a sense of depth | `components/AmbientBackground.jsx` |
| The "What if?" chart reshapes live as you drag the sliders | Makes compound growth something you can feel | `components/GrowthCalculator.jsx` |
| Badges pop in with a little spin when unlocked | Rewards good habits | `components/ui/Toasts.jsx` |
| Numbers roll digit by digit | You can *see* money and points change | `components/ui/RollingNumber.jsx` |
| Savings jars fill with liquid that sloshes when the level changes | Makes "saving toward a goal" visible | `components/ui/JarFill.jsx` |
| "+5 pts" floats up from your score | Connects an action to the points it earned | `ScoreDeltas` in `components/ui/MotionKit.jsx` |
| Prices and gains briefly light up after "Skip ahead 1 month" | Shows what moved | `useFlash` in `MotionKit.jsx` |
| Charts draw in, then reshape to new prices | Shows the trend changing | `components/ui/Charts.jsx` |
| Lesson and challenge icons fly from the card into the dialog | Keeps you oriented | `layoutId` in `pages/Learn.jsx`, `pages/Choices.jsx` |
| New activity slides in at the top with a highlight | Shows what just happened | `components/ActivityList.jsx` |
| Pages slide in from the side you navigated towards | Gives a sense of place | `App.jsx` |
| Cards reveal as you scroll and lift on hover | Gentle polish | `Reveal` in `MotionKit.jsx` |
| Dialogs are swipe-down sheets on phones; toasts swipe away | Natural mobile gestures | `components/ui/Modal.jsx`, `Toasts.jsx` |
| Coach answers fade in word by word, then follow-up questions stagger in | Feels like a reply, and keeps you learning | `pages/Ask.jsx` |
| Activity filters slide a highlight between them; the list rearranges smoothly | Find things without losing your place | `components/ActivityList.jsx` |
| A thin bar fills as you scroll a lesson | Shows how much is left to read | `progress` in `components/ui/Modal.jsx` |
| On phones, the top bar tucks away while you scroll down | More room to read | `MobileTopBar` in `components/Nav.jsx` |
| Confetti for a filled jar, perfect quiz or great choice | Celebrates rare wins | `components/ui/Celebrate.jsx` |

Everyday motion uses soft springs with no bounce; only rare happy moments get a little bounce. Buttons you press often use a quick CSS press effect instead. Everything follows the device's **reduce motion** setting: positions and sizes change instantly, the background stays still, and the confetti is skipped.

---

## Installable app (PWA)

`client/public/manifest.webmanifest` and `client/public/sw.js` make FINOVA installable. The service worker only runs in the **built** app (`npm run build`), never during development:
- Pages load from the network first, with a saved copy for offline use.
- Built JS/CSS/icons are cached (their file names change with every build, so updates come through).
- `/api` is never cached, so your money is always live. When offline, the app explains that it needs a connection.

## Deploying

- **Server** (e.g. Render): `npm start` in `server/`. Set `CLIENT_ORIGIN` to your website's address and `DB_PATH` to a persistent disk path (e.g. `/var/data/finova.db`).
- **Client** (e.g. Vercel): build with `npm run build` in `client/`. Set `VITE_API_BASE_URL` to your server's address.

See `server/.env.example` and `client/.env.example`.
