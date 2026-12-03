// Monthly plan: your pretend salary, your bills, and an optional auto-save into a jar.
// Every time a month passes, these happen automatically. The bar shows how your salary is split,
// next to the 50/30/20 guide from the budgeting lesson.
import { useId, useState } from 'react';
import { motion } from 'motion/react';
import { CalendarClock, FastForward, Pencil } from 'lucide-react';
import { useApp } from '../lib/store';
import { rupees } from '../lib/format';
import { spring } from '../lib/motion';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { RollingNumber } from './ui/RollingNumber';
import { Reveal } from './ui/MotionKit';
import { AmountWords, RupeeInput } from './ui/Bits';

const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);

function planTip(plan) {
  if (plan.salary === 0) return 'No salary means bills come out of your savings. Try adding a salary.';
  if (plan.leftover < 0) return 'Your bills and auto-save add up to more than your salary. Something has to give!';
  if (plan.autosave === 0) return 'Tip: turn on auto-save. Saving on payday, before you spend, is the easiest way to save.';
  const savePct = pct(plan.autosave, plan.salary);
  const billPct = pct(plan.bills, plan.salary);
  if (billPct > 60) return `Bills take ${billPct}% of your salary. The 50/30/20 guide suggests about 50%.`;
  if (savePct >= 20) return `You save ${savePct}% every month. That hits the 20% goal! 🎉`;
  return `You save ${savePct}% every month. The 50/30/20 guide suggests aiming for 20%.`;
}

export function MonthlyPlan() {
  const { state, act } = useApp();
  const { plan } = state;
  const [editing, setEditing] = useState(false);
  const [skipping, setSkipping] = useState(0);

  const skip = async (months) => {
    setSkipping(months);
    try {
      await act('post', '/next-month', { months });
    } catch {
      // toast shown by act()
    } finally {
      setSkipping(0);
    }
  };

  const wants = Math.max(0, plan.leftover);
  const segments = [
    { id: 'bills', label: 'Bills (needs)', value: plan.bills, color: 'var(--color-ink)', guide: '50%' },
    { id: 'save', label: 'Auto-save', value: plan.autosave, color: 'var(--color-brand)', guide: '20%' },
    { id: 'wants', label: 'Left for wants', value: wants, color: 'var(--color-lime)', guide: '30%' },
  ];
  const total = segments.reduce((sum, s) => sum + s.value, 0) || 1;

  return (
    <Reveal as="section" className="card mt-5 p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">Every month · Month {state.month}</p>
          <h2 className="mt-1 text-[22px] font-bold">Your monthly plan</h2>
          <p className="mt-1 max-w-xl text-[14px] text-ink-2">
            Each time a month passes you get paid, your bills are paid, and your auto-save goes into a jar. If you run out, your Emergency fund
            steps in.
          </p>
        </div>
        <Button variant="soft" size="sm" onClick={() => setEditing(true)}>
          <Pencil className="h-4 w-4" aria-hidden /> Edit plan
        </Button>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <PlanStat label="Salary" value={plan.salary} sign="+" tone="text-brand" />
        <PlanStat label="Bills" value={plan.bills} sign="-" />
        <PlanStat label={plan.autosaveGoalName ? `Auto-save → ${plan.autosaveGoalName}` : 'Auto-save'} value={plan.autosave} sign="-" />
        <PlanStat label="Left for wants" value={plan.leftover} highlight />
      </div>

      {/* How the salary is split. Segments grow and shrink smoothly when the plan changes. */}
      <div className="mt-6">
        <div className="flex h-4 gap-1 overflow-hidden rounded-full" aria-hidden>
          {segments.map((s) => (
            <motion.span
              key={s.id}
              className="h-full min-w-0 rounded-full"
              style={{ background: s.color }}
              initial={false}
              animate={{ flexGrow: s.value / total, opacity: s.value > 0 ? 1 : 0 }}
              transition={spring}
            />
          ))}
        </div>
        <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-ink-2">
          {segments.map((s) => (
            <li key={s.id} className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: s.color }} aria-hidden />
              {s.label}: <span className="font-semibold text-ink tabular-nums">{pct(s.value, plan.salary)}%</span>
              <span className="text-ink-3">(guide: {s.guide})</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 flex flex-col gap-4 rounded-3xl bg-paper p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <p className="text-[14px] leading-relaxed text-ink-2">{planTip(plan)}</p>
        <div className="flex shrink-0 gap-2">
          <Button onClick={() => skip(1)} loading={skipping === 1} disabled={Boolean(skipping)}>
            {skipping !== 1 ? <FastForward className="h-4 w-4" aria-hidden /> : null} Next payday
          </Button>
          <Button variant="outline" onClick={() => skip(12)} loading={skipping === 12} disabled={Boolean(skipping)}>
            {skipping !== 12 ? <CalendarClock className="h-4 w-4" aria-hidden /> : null} 1 year
          </Button>
        </div>
      </div>

      <PlanModal open={editing} onClose={() => setEditing(false)} />
    </Reveal>
  );
}

function PlanStat({ label, value, sign = '', tone = '', highlight = false }) {
  return (
    <div className={`min-w-0 rounded-2xl p-3.5 ${highlight ? 'bg-lime text-on-lime' : 'bg-paper'}`}>
      <div className={`truncate text-[12px] ${highlight ? 'text-on-lime/70' : 'text-ink-3'}`}>{label}</div>
      <RollingNumber
        value={value}
        format={(v) => (sign && v > 0 ? sign : '') + rupees(v)}
        className={`mt-0.5 font-display text-[19px] font-bold ${value < 0 ? 'text-coral' : highlight ? 'text-on-lime' : tone}`}
      />
    </div>
  );
}

function PlanModal({ open, onClose }) {
  const { state, act } = useApp();
  const { plan, goals } = state;
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [wasOpen, setWasOpen] = useState(false);

  // Fill the form each time the dialog opens
  if (open && !wasOpen) {
    setWasOpen(true);
    setError('');
    setForm({
      salary: String(plan.salary),
      bills: String(plan.bills),
      autosave: String(plan.autosave),
      autosaveGoalId: String(plan.autosaveGoalId ?? goals.find((g) => g.isEmergency)?.id ?? ''),
    });
  }
  if (!open && wasOpen) setWasOpen(false);

  const update = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await act(
        'patch',
        '/plan',
        {
          salary: Number(form.salary || 0),
          bills: Number(form.bills || 0),
          autosave: Number(form.autosave || 0),
          autosaveGoalId: form.autosaveGoalId ? Number(form.autosaveGoalId) : null,
        },
        { inline: true }
      );
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const left = form ? Number(form.salary || 0) - Number(form.bills || 0) - Number(form.autosave || 0) : 0;

  return (
    <Modal open={open} onClose={onClose} title="Edit monthly plan">
      {form ? (
        <form onSubmit={submit} className="space-y-4">
          <p className="text-[14.5px] text-ink-2">These happen automatically every time a month passes. All pretend, so try different numbers!</p>
          <MoneyInput label="Salary (money in)" hint="What you earn each month." value={form.salary} onChange={update('salary')} autoFocus />
          <MoneyInput label="Bills (needs)" hint="Rent, food, travel, phone…" value={form.bills} onChange={update('bills')} />
          <MoneyInput label="Auto-save" hint="Moved into a jar on payday, before you can spend it." value={form.autosave} onChange={update('autosave')} />
          <div>
            <label htmlFor="autosave-jar" className="mb-1.5 block text-[13px] font-semibold text-ink-2">
              Auto-save into
            </label>
            <select
              id="autosave-jar"
              value={form.autosaveGoalId}
              onChange={(e) => update('autosaveGoalId')(e.target.value)}
              className="h-12 w-full rounded-2xl bg-paper px-4 text-[15px] font-medium outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)]"
            >
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.emoji} {g.name}
                </option>
              ))}
            </select>
          </div>
          <div className={`rounded-2xl px-4 py-3 text-[14px] ${left < 0 ? 'bg-coral-soft text-coral' : 'bg-brand-soft text-brand'}`}>
            Left for wants each month: <span className="font-bold">{rupees(left)}</span>
          </div>
          {error ? <p className="text-[13px] font-medium text-coral">{error}</p> : null}
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            Save plan
          </Button>
        </form>
      ) : null}
    </Modal>
  );
}

function MoneyInput({ label, hint, value, onChange, autoFocus = false }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 flex items-baseline justify-between text-[13px] font-semibold text-ink-2">
        {label} <span className="font-normal text-ink-3">{hint}</span>
      </label>
      <div className="flex items-center rounded-2xl bg-paper px-4 focus-within:shadow-[inset_0_0_0_2px_var(--color-ink)]">
        <span className="font-display text-[18px] font-semibold text-ink-3">₹</span>
        <RupeeInput
          id={id}
          autoFocus={autoFocus}
          value={value}
          onChange={onChange}
          className="h-12 w-full bg-transparent pl-2 font-display text-[18px] font-semibold tabular-nums outline-none"
        />
        <AmountWords value={value} className="bg-transparent" />
      </div>
    </div>
  );
}
