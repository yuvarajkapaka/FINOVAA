// Money: your spending money, your savings jars, and a list of everything that happened.
import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Lightbulb, Minus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../lib/store';
import { rupees } from '../lib/format';
import { fadeUp, spring } from '../lib/motion';
import { RollingNumber } from '../components/ui/RollingNumber';
import { JarFill } from '../components/ui/JarFill';
import { ActivityFilters, ActivityList, filterActivity } from '../components/ActivityList';
import { MonthlyPlan } from '../components/MonthlyPlan';
import { Term } from '../components/ui/Term';
import { Modal } from '../components/ui/Modal';
import { Button } from '../components/ui/Button';
import { AmountField, Badge, PageHeader } from '../components/ui/Bits';

const INCOME_NOTES = ['Salary', 'Freelance work', 'Gift', 'Sold something'];
const SPEND_NOTES = ['Food', 'Rent', 'Bills', 'Shopping', 'Travel', 'Fun'];
const JAR_EMOJIS = ['🎯', '🏖️', '🎓', '💻', '🏍️', '🎁', '🏠', '💍', '📱', '✈️'];

export default function Money() {
  const { state } = useApp();
  const [cashModal, setCashModal] = useState(null); // 'income' | 'spend'
  const [jarMove, setJarMove] = useState(null); // { goal, mode: 'add' | 'take' }
  const [jarForm, setJarForm] = useState(null); // { goal? }
  const [activityFilter, setActivityFilter] = useState('all');

  const emergency = state.goals.find((g) => g.isEmergency);

  return (
    <div>
      <PageHeader title="Money" subtitle="Your everyday money and your savings jars. Moving money into a jar keeps it safe from everyday spending." />

      <div className="grid gap-5 lg:grid-cols-12">
        <motion.section {...fadeUp} className="card p-6 sm:p-7 lg:col-span-7">
          <p className="text-[14px] font-medium text-ink-2">
            <Term id="cash" />
          </p>
          <div className="mt-1 font-display text-[44px] leading-none font-bold tracking-tight sm:text-[56px]">
            <RollingNumber value={state.totals.cash} />
          </div>
          <p className="mt-3 text-[14px] text-ink-3">Ready to use right now. Add pretend income or record spending to practise.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button variant="brand" onClick={() => setCashModal('income')}>
              <Plus className="h-4 w-4" aria-hidden /> Add income
            </Button>
            <Button variant="outline" onClick={() => setCashModal('spend')}>
              <Minus className="h-4 w-4" aria-hidden /> Record spending
            </Button>
          </div>
        </motion.section>

        <motion.section {...fadeUp} transition={{ ...spring, delay: 0.05 }} className="flex flex-col justify-between rounded-[28px] bg-sun-soft p-6 sm:p-7 lg:col-span-5">
          <div>
            <span className="grid h-10 w-10 place-items-center rounded-2xl bg-white/70 text-sun">
              <Lightbulb className="h-5 w-5" aria-hidden />
            </span>
            <h2 className="mt-4 text-[18px] font-bold">{emergency && !emergency.done ? 'Tip: Fill your Emergency fund first' : 'Tip: The 50/30/20 rule'}</h2>
            <p className="mt-2 text-[14.5px] leading-relaxed text-ink-2">
              {emergency && !emergency.done
                ? `Surprises happen: a broken phone, a hospital visit. An emergency fund of ${rupees(emergency.target)} (about 3 months of basic costs) means a surprise never becomes a crisis.`
                : 'A simple way to plan any salary: 50% for needs, 30% for wants, and 20% for saving and investing. Save the 20% first, on payday.'}
            </p>
          </div>
          {emergency && !emergency.done ? (
            <Button variant="primary" className="mt-5 self-start" onClick={() => setJarMove({ goal: emergency, mode: 'add' })}>
              Add to Emergency fund
            </Button>
          ) : null}
        </motion.section>
      </div>

      <MonthlyPlan />

      <section className="mt-10">
        <div className="mb-4 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-[24px] font-bold">
              <Term id="jar">Savings jars</Term>
            </h2>
            <p className="mt-1 text-[14px] text-ink-3">
              {rupees(state.totals.saved)} saved across {state.goals.length} jar{state.goals.length === 1 ? '' : 's'}
            </p>
          </div>
          <Button variant="primary" size="sm" onClick={() => setJarForm({})}>
            <Plus className="h-4 w-4" aria-hidden /> New jar
          </Button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {state.goals.map((goal, i) => (
              <JarCard key={goal.id} index={i} goal={goal} onMove={(mode) => setJarMove({ goal, mode })} onEdit={() => setJarForm({ goal })} />
            ))}
          </AnimatePresence>
        </div>
      </section>

      <section className="mt-10">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="text-[24px] font-bold">Activity</h2>
          <ActivityFilters value={activityFilter} onChange={setActivityFilter} items={state.activity} />
        </div>
        <div className="card px-2 py-2 sm:px-4">
          <ActivityList items={filterActivity(state.activity, activityFilter)} />
        </div>
      </section>

      <CashModal mode={cashModal} onClose={() => setCashModal(null)} />
      <JarMoveModal move={jarMove} onClose={() => setJarMove(null)} />
      <JarFormModal form={jarForm} onClose={() => setJarForm(null)} />
    </div>
  );
}

function JarCard({ goal, index, onMove, onEdit, ref }) {
  return (
    <motion.article
      ref={ref}
      layout
      initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true }}
      exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15 } }}
      transition={{ ...spring, delay: (index % 3) * 0.06 }}
      className={`card flex flex-col p-5 ${goal.done ? 'shadow-[inset_0_0_0_2px_var(--color-brand)]' : ''}`}
    >
      <div className="flex items-start gap-4">
        <JarFill percent={goal.percent} emoji={goal.emoji} size={60} />
        <div className="min-w-0 flex-1 pt-1">
          <h3 className="truncate text-[16px] font-bold">{goal.name}</h3>
          <div className="mt-1">
            {goal.isEmergency ? (
              <Badge tone="great">
                <Term id="emergency">Safety net</Term>
              </Badge>
            ) : goal.done ? (
              <Badge tone="great">🎉 Goal reached</Badge>
            ) : (
              <span className="text-[12.5px] text-ink-3">{goal.percent}% full</span>
            )}
          </div>
          <div className="mt-3">
            <RollingNumber value={goal.saved} className="font-display text-[22px] font-bold" />
            <div className="text-[13px] text-ink-3">of {rupees(goal.target)}</div>
          </div>
        </div>
        <button type="button" onClick={onEdit} aria-label={`Edit ${goal.name}`} className="press -mt-1 -mr-1 grid h-9 w-9 place-items-center rounded-full text-ink-3 hover:bg-ink/[0.05] hover:text-ink">
          <Pencil className="h-4 w-4" />
        </button>
      </div>

      <div className="mt-5 flex gap-2">
        <Button size="sm" variant="brand" className="flex-1" onClick={() => onMove('add')}>
          <Plus className="h-4 w-4" aria-hidden /> Add
        </Button>
        <Button size="sm" variant="soft" className="flex-1" onClick={() => onMove('take')} disabled={goal.saved === 0}>
          <Minus className="h-4 w-4" aria-hidden /> Take out
        </Button>
      </div>
    </motion.article>
  );
}

function CashModal({ mode, onClose }) {
  const { act, state } = useApp();
  const [amount, setAmount] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isIncome = mode === 'income';
  const notes = isIncome ? INCOME_NOTES : SPEND_NOTES;

  const close = () => {
    onClose();
    setAmount('');
    setNote('');
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await act('post', isIncome ? '/money/income' : '/money/spend', { amount, note: note || notes[0] }, { inline: true });
      close();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(mode)} onClose={close} title={isIncome ? 'Add income' : 'Record spending'}>
      <form onSubmit={submit}>
        <p className="mb-5 text-[14.5px] text-ink-2">
          {isIncome ? 'Pretend you got paid. This adds to your spending money.' : 'Pretend you bought something. This comes out of your spending money.'}
        </p>
        <AmountField
          value={amount}
          onChange={setAmount}
          error={error}
          max={isIncome ? 0 : state.totals.cash}
          hint={isIncome ? '' : `You have ${rupees(state.totals.cash)} to spend.`}
        />
        <fieldset className="mt-2">
          <legend className="mb-2 text-[13px] font-semibold text-ink-2">{isIncome ? 'Where is it from?' : 'What is it for?'}</legend>
          <div className="flex flex-wrap gap-2">
            {notes.map((n) => {
              const selected = (note || notes[0]) === n;
              return (
                <button
                  key={n}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setNote(n)}
                  className={`press rounded-full px-3.5 py-2 text-[13px] font-semibold transition-colors ${selected ? 'bg-ink text-paper' : 'bg-ink/[0.05] text-ink-2 hover:bg-ink/[0.09]'}`}
                >
                  {n}
                </button>
              );
            })}
          </div>
        </fieldset>
        <Button type="submit" variant={isIncome ? 'brand' : 'primary'} size="lg" className="mt-7 w-full" loading={busy}>
          {isIncome ? 'Add income' : 'Record spending'}
        </Button>
      </form>
    </Modal>
  );
}

function JarMoveModal({ move, onClose }) {
  const { act, state } = useApp();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const goal = move ? state.goals.find((g) => g.id === move.goal.id) || move.goal : null;
  const adding = move?.mode === 'add';
  const left = goal ? Math.max(0, goal.target - goal.saved) : 0;

  const close = () => {
    onClose();
    setAmount('');
    setError('');
  };

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      await act('post', `/goals/${goal.id}/${adding ? 'add' : 'take'}`, { amount }, { inline: true });
      close();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(move)} onClose={close} title={goal ? `${adding ? 'Add to' : 'Take from'} ${goal.name}` : ''}>
      {goal ? (
        <form onSubmit={submit}>
          <div className="mb-5 flex items-center gap-3 rounded-2xl bg-paper p-4">
            <span className="text-[28px]" aria-hidden>
              {goal.emoji}
            </span>
            <div className="flex-1">
              <div className="text-[13px] text-ink-3">In this jar</div>
              <div className="font-display text-[20px] font-bold">
                {rupees(goal.saved)} <span className="text-[14px] font-medium text-ink-3">of {rupees(goal.target)}</span>
              </div>
            </div>
          </div>
          <AmountField
            value={amount}
            onChange={setAmount}
            error={error}
            quick={adding ? [1000, 5000, ...(left > 0 && left <= state.totals.cash ? [left] : [])] : [1000, 5000]}
            max={adding ? 0 : goal.saved}
            hint={
              adding
                ? `From your spending money (${rupees(state.totals.cash)}).${left > 0 ? ` ${rupees(left)} left to reach the goal.` : ''}`
                : 'Goes back to your spending money.'
            }
          />
          <Button type="submit" variant={adding ? 'brand' : 'primary'} size="lg" className="mt-4 w-full" loading={busy}>
            {adding ? 'Add to jar' : 'Take out'}
          </Button>
        </form>
      ) : null}
    </Modal>
  );
}

function JarFormModal({ form, onClose }) {
  const { act } = useApp();
  const editing = form?.goal;
  const [name, setName] = useState('');
  const [target, setTarget] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [lastForm, setLastForm] = useState(null);

  // Fill the form whenever it opens for a different jar
  if (form !== lastForm) {
    setLastForm(form);
    setName(editing?.name ?? '');
    setTarget(editing ? String(editing.target) : '');
    setEmoji(editing?.emoji ?? '🎯');
    setError('');
    setConfirmDelete(false);
  }

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (editing) await act('patch', `/goals/${editing.id}`, { name, target, emoji }, { inline: true });
      else await act('post', '/goals', { name, target, emoji }, { inline: true });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await act('delete', `/goals/${editing.id}`);
      onClose();
    } catch {
      // the toast already explains what went wrong
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(form)} onClose={onClose} title={editing ? 'Edit jar' : 'New savings jar'}>
      <form onSubmit={submit}>
        {!editing ? <p className="mb-5 text-[14.5px] text-ink-2">What are you saving for? Giving money a job makes it easier to save.</p> : null}
        <label className="mb-2 block text-[13px] font-semibold text-ink-2" htmlFor="jar-name">
          Name
        </label>
        <input
          id="jar-name"
          data-autofocus=""
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Goa trip"
          maxLength={40}
          className="h-13 w-full rounded-2xl bg-paper px-4 text-[16px] font-medium outline-none focus:shadow-[inset_0_0_0_2px_var(--color-ink)]"
        />
        <div className="mt-5 mb-2 text-[13px] font-semibold text-ink-2">Pick an icon</div>
        <div className="flex flex-wrap gap-2">
          {JAR_EMOJIS.map((e) => (
            <button
              key={e}
              type="button"
              aria-pressed={emoji === e}
              aria-label={`Icon ${e}`}
              onClick={() => setEmoji(e)}
              className={`press grid h-11 w-11 place-items-center rounded-2xl text-[20px] transition-colors ${
                emoji === e ? 'bg-ink/[0.08] shadow-[inset_0_0_0_2px_var(--color-ink)]' : 'bg-paper hover:bg-ink/[0.05]'
              }`}
            >
              {e}
            </button>
          ))}
        </div>
        <div className="mt-5">
          <AmountField label="Goal amount" value={target} onChange={setTarget} error={error} quick={[5000, 20000, 50000]} autoFocus={false} />
        </div>
        <Button type="submit" size="lg" className="mt-2 w-full" loading={busy && !confirmDelete}>
          {editing ? 'Save changes' : 'Create jar'}
        </Button>

        {editing && !editing.isEmergency ? (
          <div className="mt-4 border-t border-line pt-4">
            <AnimatePresence mode="wait" initial={false}>
              {confirmDelete ? (
                <motion.div key="confirm" initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={spring}>
                  <p className="mb-3 text-[14px] text-ink-2">
                    Delete this jar?{editing.saved > 0 ? ` The ${rupees(editing.saved)} inside goes back to your spending money.` : ''}
                  </p>
                  <div className="flex gap-2">
                    <Button variant="soft" className="flex-1" onClick={() => setConfirmDelete(false)}>
                      Cancel
                    </Button>
                    <Button variant="danger" className="flex-1" loading={busy} onClick={remove}>
                      Delete jar
                    </Button>
                  </div>
                </motion.div>
              ) : (
                <motion.div key="ask" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <Button variant="ghost" className="w-full text-coral! hover:bg-coral-soft!" onClick={() => setConfirmDelete(true)}>
                    <Trash2 className="h-4 w-4" aria-hidden /> Delete jar
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : null}
      </form>
    </Modal>
  );
}
