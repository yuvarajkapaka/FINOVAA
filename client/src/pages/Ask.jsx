// Ask: chat with the money coach, which answers common beginner questions using your own numbers.
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowUp } from 'lucide-react';
import { useApp } from '../lib/store';
import { api } from '../lib/api';
import { fadeUp, spring } from '../lib/motion';
import { PageHeader } from '../components/ui/Bits';

const STORAGE_KEY = 'finova:chat';
const FALLBACK_SUGGESTIONS = ['How am I doing?', 'What should I do next?', 'What is an emergency fund?', 'How do I start investing?'];
const HELLO = {
  id: 'hello',
  from: 'coach',
  text: 'Hi! I’m your money coach. Ask me anything, from “what is inflation?” to “how am I doing?”. No question is too basic.',
};

function loadChat() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY)) || [HELLO];
  } catch {
    return [HELLO];
  }
}

export default function Ask() {
  const { notify } = useApp();
  const [messages, setMessages] = useState(loadChat);
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [suggestions, setSuggestions] = useState(FALLBACK_SUGGESTIONS);
  const endRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    api
      .get('/coach')
      .then((data) => setSuggestions(data.suggestions))
      .catch(() => {});
  }, []);

  useEffect(() => {
    // `fresh` only matters for the first render of a new answer, so it isn't saved.
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-30).map(({ fresh, ...m }) => m))); // eslint-disable-line no-unused-vars
    if (messages.length > 1) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, thinking]);

  const send = async (text) => {
    const question = text.trim();
    if (!question || thinking) return;
    setInput('');
    setMessages((m) => [...m, { id: `u${Date.now()}`, from: 'you', text: question }]);
    setThinking(true);
    try {
      const res = await api.post('/coach', { question });
      setMessages((m) => [...m, { id: `c${Date.now()}`, from: 'coach', text: res.answer, related: res.related, fresh: true }]);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setThinking(false);
      inputRef.current?.focus();
    }
  };

  return (
    <div>
      <PageHeader title="Ask the coach" subtitle="Confused by a money word, or not sure what to do next? Just ask, in your own words." />

      <motion.section {...fadeUp} className="card flex min-h-[60dvh] flex-col overflow-hidden">
        <div className="flex-1 space-y-4 p-5 sm:p-7" aria-live="polite">
          <AnimatePresence initial={false}>
            {messages.map((message, i) => (
              <Bubble
                key={message.id}
                message={message}
                // Follow-up questions only under the latest answer, and not while the coach is busy
                followUps={i === messages.length - 1 && !thinking ? message.related : null}
                onAsk={send}
              />
            ))}
            {thinking ? <Thinking key="thinking" /> : null}
          </AnimatePresence>
          <div ref={endRef} />
        </div>

        <div className="border-t border-line bg-paper/60 p-4 sm:p-5">
          <div className="mb-3 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
            {suggestions.map((s) => (
              <button
                key={s}
                type="button"
                disabled={thinking}
                onClick={() => send(s)}
                className="press shrink-0 rounded-full bg-card px-3.5 py-2 text-[13px] font-semibold text-ink-2 shadow-[0_0_0_1px_rgb(var(--ring)/0.08)] transition-colors hover:text-ink disabled:opacity-50"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 rounded-2xl bg-card p-1.5 pl-4 shadow-[0_0_0_1px_rgb(var(--ring)/0.1)] focus-within:shadow-[0_0_0_2px_var(--color-ink)]"
          >
            <label htmlFor="coach-input" className="sr-only">
              Your question
            </label>
            <input
              id="coach-input"
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type your question…"
              maxLength={500}
              autoComplete="off"
              className="h-11 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-3"
            />
            <button
              type="submit"
              disabled={!input.trim() || thinking}
              aria-label="Send"
              className="press grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-ink text-paper transition-opacity disabled:opacity-30"
            >
              <ArrowUp className="h-5 w-5" />
            </button>
          </form>
          <p className="mt-2.5 text-center text-[12px] text-ink-3">For learning only. This is not real financial advice.</p>
        </div>
      </motion.section>
    </div>
  );
}

function Bubble({ message, followUps, onAsk }) {
  const mine = message.from === 'you';
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, filter: 'blur(4px)' }}
      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      transition={spring}
      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
    >
      <div className={`max-w-[85%] sm:max-w-[75%] ${mine ? '' : 'flex gap-3'}`}>
        {!mine ? (
          <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-lime text-[15px]" aria-hidden>
            🧭
          </span>
        ) : null}
        <div>
          <div
            className={`rounded-3xl px-4 py-3 text-[15px] leading-relaxed whitespace-pre-line ${
              mine ? 'rounded-br-lg bg-ink text-paper' : 'rounded-tl-lg bg-paper text-ink'
            }`}
          >
            {message.fresh && !mine ? <WordReveal text={message.text} /> : message.text}
          </div>
          {followUps?.length ? (
            <div className="mt-2.5 flex flex-wrap gap-2" aria-label="Ask next">
              {followUps.map((question, i) => (
                <motion.button
                  key={question}
                  type="button"
                  onClick={() => onAsk(question)}
                  initial={{ opacity: 0, y: 6, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  // wait for the answer to finish appearing, then stagger in
                  transition={{ ...spring, delay: (message.fresh ? 0.45 : 0) + i * 0.06 }}
                  className="press rounded-full bg-brand-soft px-3.5 py-1.5 text-[13px] font-semibold text-brand transition-colors hover:brightness-95"
                >
                  {question} →
                </motion.button>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}

// A new answer fades in word by word, as if the coach is saying it.
function WordReveal({ text }) {
  let word = 0;
  return text.split(/(\s+)/).map((part, i) =>
    /^\s+$/.test(part) ? (
      part
    ) : (
      <motion.span
        key={i}
        initial={{ opacity: 0, filter: 'blur(4px)' }}
        animate={{ opacity: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.35, delay: Math.min(word++, 80) * 0.018 }}
      >
        {part}
      </motion.span>
    )
  );
}

function Thinking() {
  const reduce = useReducedMotion();
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.1 } }} className="flex gap-3">
      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-lime text-[15px]" aria-hidden>
        🧭
      </span>
      <div className="flex items-center gap-1.5 rounded-3xl rounded-tl-lg bg-paper px-4 py-3.5" role="status" aria-label="The coach is thinking">
        {reduce ? (
          <span className="text-[14px] text-ink-3">Thinking…</span>
        ) : (
          [0, 1, 2].map((i) => (
            <motion.span
              key={i}
              className="h-2 w-2 rounded-full bg-ink/40"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1, repeat: Infinity, delay: i * 0.15, ease: 'easeInOut' }}
            />
          ))
        )}
      </div>
    </motion.div>
  );
}
