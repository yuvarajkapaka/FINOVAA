// Invest: practise with five made-up funds and skip ahead in time to see what happens.
import { useState } from 'react';
import { motion } from 'motion/react';
import { CalendarClock, FastForward, Info, Sprout } from 'lucide-react';
import { useApp } from '../lib/store';
import { price, rupees, signedPercent, signedRupees } from '../lib/format';
import { fadeUp, spring } from '../lib/motion';
import { RollingNumber } from '../components/ui/RollingNumber';
import { Reveal, useFlash } from '../components/ui/MotionKit';
import { Sparkline, PriceChart } from '../components/ui/Charts';
import { Term } from '../components/ui/Term';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { AmountField, PageHeader, RiskMeter, Segmented } from '../components/ui/Bits';
import { GrowthCalculator } from '../components/GrowthCalculator';

const gainColor = (n) => (n > 0 ? 'text-brand' : n < 0 ? 'text-coral' : 'text-ink-2');
const flashColor = (n) => (n >= 0 ? 'rgba(11, 122, 92, 0.18)' : 'rgba(212, 69, 46, 0.18)');

export default function Invest() {
  const { state, act } = useApp();
  const [openFund, setOpenFund] = useState(null);
  const [skipping, setSkipping] = useState(0); // how many months are being skipped right now
  const { totals } = state;
  const owned = state.funds.filter((f) => f.owned);
  const emergency = state.goals.find((g) => g.isEmergency);
  const gainPercent = totals.putIn ? Math.round((totals.gain / totals.putIn) * 1000) / 10 : 0;

  const skipAhead = async (months) => {
    setSkipping(months);
    try {
      await act('post', '/invest/next-month', { months });
    } catch {
      // toast shown by act()
    } finally {
      setSkipping(0);
    }
  };

  return (
    <div>
      <PageHeader title="Invest" subtitle="Practise investing with pretend money. These funds are made up, but they rise and fall like real ones." />

      <div className="grid gap-5 lg:grid-cols-12">
        <motion.section {...fadeUp} className="card p-6 sm:p-7 lg:col-span-8">
          <h2 className="text-[17px] font-bold">Your investments</h2>
          {owned.length ? (
            <>
              <div className="mt-5 grid grid-cols-3 gap-4">
                <Stat label={<Term id="putIn" />} value={<RollingNumber value={totals.putIn} />} />
                <Stat label={<Term id="invested">Worth now</Term>} value={<RollingNumber value={totals.invested} />} />
                <Stat
                  label={<Term id="gain" />}
                  value={<RollingNumber value={totals.gain} format={signedRupees} className={`transition-colors duration-500 ${gainColor(totals.gain)}`} />}
                  note={<span className={gainColor(totals.gain)}>{signedPercent(gainPercent)}</span>}
                />
              </div>
              <div className="mt-6">
                <div className="mb-2 text-[13px] font-semibold text-ink-2">How your money is spread</div>
                <div className="flex h-3 gap-1 overflow-hidden rounded-full">
                  {owned.map((f) => (
                    <span
                      key={f.id}
                      className="h-full rounded-full transition-[flex-grow] duration-700"
                      style={{ flexGrow: f.owned.worth, background: f.color }}
                      title={f.name}
                    />
                  ))}
                </div>
                <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5">
                  {owned.map((f) => (
                    <li key={f.id} className="flex items-center gap-2 text-[13px] text-ink-2">
                      <span className="h-2 w-2 rounded-full" style={{ background: f.color }} aria-hidden />
                      {f.name} · {Math.round((f.owned.worth / totals.invested) * 100)}%
                    </li>
                  ))}
                </ul>
              </div>
            </>
          ) : (
            <div className="mt-4 flex items-start gap-4 rounded-3xl bg-violet-soft p-5">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-violet">
                <Sprout className="h-5 w-5" aria-hidden />
              </span>
              <div>
                <p className="font-semibold">You haven’t invested yet</p>
                <p className="mt-1 text-[14px] leading-relaxed text-ink-2">
                  Pick a fund below and start small, like ₹1,000. Then skip ahead a few months to see how it changes.
                </p>
              </div>
            </div>
          )}
        </motion.section>

        <motion.section
          {...fadeUp}
          transition={{ ...spring, delay: 0.05 }}
          className="flex flex-col justify-between rounded-[28px] bg-night p-6 text-white sm:p-7 lg:col-span-4"
        >
          <div>
            <p className="text-[14px] text-white/60">
              <Term id="month" dark>
                Game month
              </Term>
            </p>
            <div className="mt-1 font-display text-[56px] leading-none font-bold">
              <RollingNumber value={state.month} format={String} />
            </div>
            <p className="mt-3 text-[14px] leading-relaxed text-white/65">Investing takes time. Skip ahead to watch prices move. Each month you also get paid and pay your bills.</p>
          </div>
          <div className="mt-6 flex flex-col gap-2">
            <Button variant="lime" size="lg" className="w-full" onClick={() => skipAhead(1)} loading={skipping === 1} disabled={Boolean(skipping)}>
              {skipping !== 1 ? <FastForward className="h-4 w-4" aria-hidden /> : null} Skip ahead 1 month
            </Button>
            <Button variant="glass" className="w-full" onClick={() => skipAhead(12)} loading={skipping === 12} disabled={Boolean(skipping)}>
              {skipping !== 12 ? <CalendarClock className="h-4 w-4" aria-hidden /> : null} Skip a whole year
            </Button>
          </div>
        </motion.section>
      </div>

      {emergency && !emergency.done ? (
        <motion.div {...fadeUp} className="mt-5 flex items-start gap-3 rounded-3xl bg-sun-soft px-5 py-4 text-[14px] text-ink-2">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sun" aria-hidden />
          <p>
            <span className="font-semibold text-ink">Good to know:</span> in real life, most people fill their emergency fund before investing. Yours is{' '}
            {emergency.percent}% full. Here it’s pretend money, so feel free to try both.
          </p>
        </motion.div>
      ) : null}

      <section className="mt-10">
        <h2 className="text-[24px] font-bold">
          Practice <Term id="fund">funds</Term>
        </h2>
        <p className="mt-1 mb-4 text-[14px] text-ink-3">From safest to riskiest. Tap a fund to learn more and invest.</p>
        <div className="grid gap-4 md:grid-cols-2">
          {state.funds.map((fund, i) => (
            <FundCard key={fund.id} index={i} month={state.month} fund={fund} onOpen={() => setOpenFund(fund.id)} />
          ))}
        </div>
      </section>

      <GrowthCalculator />

      <FundModal fundId={openFund} onClose={() => setOpenFund(null)} />
    </div>
  );
}

function Stat({ label, value, note }) {
  return (
    <div className="min-w-0">
      <div className="text-[13px] text-ink-3">{label}</div>
      <div className="mt-1 truncate font-display text-[20px] font-bold sm:text-[26px]">{value}</div>
      {note ? <div className="text-[13px] font-semibold">{note}</div> : null}
    </div>
  );
}

function FundCard({ fund, index, month, onOpen }) {
  // When you skip a month, the price change and your gain briefly light up so you can spot what moved.
  const changeFlash = useFlash(month, flashColor(fund.change));
  const ownedFlash = useFlash(month, flashColor(fund.owned?.gain ?? 0));
  return (
    <Reveal as="button" index={index % 2} lift type="button" onClick={onOpen} className="card card-hover flex flex-col p-5 text-left">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: fund.color }} aria-hidden />
            <h3 className="truncate text-[17px] font-bold">{fund.name}</h3>
          </div>
          <div className="mt-1.5 flex items-center gap-3">
            <span className="text-[12.5px] text-ink-3">{fund.short}</span>
            <RiskMeter risk={fund.risk} label={fund.riskLabel} />
          </div>
        </div>
        <div className="text-right">
          <div className="text-[15px] font-semibold tabular-nums">{price(fund.price)}</div>
          <div ref={changeFlash} className={`-mr-1.5 rounded-lg px-1.5 text-[12.5px] font-semibold tabular-nums ${gainColor(fund.change)}`}>
            {signedPercent(fund.change)} this month
          </div>
        </div>
      </div>
      <p className="mt-3 text-[14px] leading-relaxed text-ink-2">{fund.what}</p>
      <div className="mt-4">
        <Sparkline values={fund.history.map((h) => h.price)} color={fund.color} />
      </div>
      <div ref={ownedFlash} className="mt-4 flex items-center justify-between rounded-2xl bg-paper px-4 py-3 text-[13.5px]">
        {fund.owned ? (
          <>
            <span>
              You own <span className="font-semibold tabular-nums">{rupees(fund.owned.worth)}</span>
            </span>
            <span className={`font-semibold tabular-nums ${gainColor(fund.owned.gain)}`}>
              {signedRupees(fund.owned.gain)} ({signedPercent(fund.owned.gainPercent)})
            </span>
          </>
        ) : (
          <>
            <span className="text-ink-3">You don’t own this yet</span>
            <span className="font-semibold">Invest →</span>
          </>
        )}
      </div>
    </Reveal>
  );
}

function FundModal({ fundId, onClose }) {
  const { state, act } = useApp();
  const fund = state.funds.find((f) => f.id === fundId);
  const [mode, setMode] = useState('buy');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const selling = mode === 'sell' && fund?.owned;

  const close = () => {
    onClose();
    setTimeout(() => {
      setMode('buy');
      setAmount('');
      setError('');
    }, 200);
  };

  const submit = async (event, all = false) => {
    event?.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = selling && (all || Number(amount) >= fund.owned.worth) ? { all: true } : { amount };
      await act('post', `/invest/${fund.id}/${selling ? 'sell' : 'buy'}`, body, { inline: true });
      setAmount('');
      if (selling && body.all) setMode('buy');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(fund)} onClose={close} title={fund?.name ?? ''} size="lg">
      {fund ? (
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[13px] text-ink-3">{fund.short}</span>
            <RiskMeter risk={fund.risk} label={<Term id="risk">{fund.riskLabel}</Term>} />
          </div>

          <div className="mt-5 rounded-3xl bg-paper p-5">
            <PriceChart history={fund.history} color={fund.color} currentMonth={state.month} />
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <InfoBlock title="What is it?" text={fund.what} />
            <InfoBlock title="Good for" text={fund.goodFor} />
            <InfoBlock title="Watch out" text={fund.watchOut} />
          </div>

          {fund.owned ? (
            <div className="mt-5 grid grid-cols-3 gap-4 rounded-3xl bg-violet-soft p-5">
              <Stat label="You put in" value={rupees(fund.owned.putIn)} />
              <Stat label="Worth now" value={rupees(fund.owned.worth)} />
              <Stat
                label="Gain"
                value={<span className={gainColor(fund.owned.gain)}>{signedRupees(fund.owned.gain)}</span>}
                note={<span className={gainColor(fund.owned.gain)}>{signedPercent(fund.owned.gainPercent)}</span>}
              />
            </div>
          ) : null}

          <form onSubmit={submit} className="mt-6">
            {fund.owned ? (
              <div className="mb-5">
                <Segmented
                  layoutId="fund-mode"
                  value={mode}
                  onChange={(m) => {
                    setMode(m);
                    setError('');
                    setAmount('');
                  }}
                  options={[
                    { value: 'buy', label: 'Invest more' },
                    { value: 'sell', label: 'Take money out' },
                  ]}
                />
              </div>
            ) : null}
            <AmountField
              value={amount}
              onChange={setAmount}
              error={error}
              autoFocus={false}
              max={selling ? fund.owned.worth : 0}
              hint={
                selling
                  ? `Goes back to your spending money. Your ${fund.name} is worth ${rupees(fund.owned.worth)}.`
                  : `From your spending money (${rupees(state.totals.cash)}). Price now: ${price(fund.price)} per unit.`
              }
            />
            <Button type="submit" size="lg" variant={selling ? 'primary' : 'brand'} className="w-full" loading={busy}>
              {selling ? 'Take money out' : `Invest in ${fund.name}`}
            </Button>
          </form>
        </div>
      ) : null}
    </Modal>
  );
}

function InfoBlock({ title, text }) {
  return (
    <div className="rounded-2xl bg-paper p-4">
      <div className="text-[12px] font-semibold tracking-wide text-ink-3 uppercase">{title}</div>
      <p className="mt-1.5 text-[14px] leading-relaxed">{text}</p>
    </div>
  );
}
