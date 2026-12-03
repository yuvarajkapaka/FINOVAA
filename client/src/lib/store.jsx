// App-wide state: the latest data from the server, the current page, toasts and celebrations.
// Every action calls the server, which replies with fresh state, so the screen is always in sync.
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { api } from './api';

export const PAGES = ['home', 'money', 'invest', 'learn', 'choices', 'ask'];

const AppContext = createContext(null);
const THEME_KEY = 'finova:theme';

// The theme class is first set by a tiny script in index.html (so there's no flash of the wrong theme).
function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme === 'dark');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', theme === 'dark' ? '#0d0f12' : '#f4f2ec');
}

function readPage() {
  const page = window.location.hash.replace(/^#\/?/, '');
  return PAGES.includes(page) ? page : 'home';
}

export function AppProvider({ children }) {
  const [state, setState] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [page, setPage] = useState(readPage);
  const [toasts, setToasts] = useState([]);
  const [celebration, setCelebration] = useState(0);
  const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));
  const toastId = useRef(0);
  const stateRef = useRef(null);
  stateRef.current = state;

  // --- Loading ---
  const load = useCallback(async () => {
    setLoadError(null);
    try {
      setState(await api.get('/state'));
    } catch (error) {
      setLoadError(error.message);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // --- Pages (kept in the URL hash, so refresh and back button work) ---
  useEffect(() => {
    const onHash = () => setPage(readPage());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  const go = useCallback((next) => {
    window.location.hash = `/${next}`;
    window.scrollTo({ top: 0 });
  }, []);

  // --- Theme ---
  // Switching reveals the new theme in a circle growing from where you clicked (where the browser supports it).
  const toggleTheme = useCallback(
    (event) => {
      const next = theme === 'dark' ? 'light' : 'dark';
      const apply = () => {
        applyTheme(next);
        localStorage.setItem(THEME_KEY, next);
        flushSync(() => setTheme(next));
      };
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!document.startViewTransition || reduce) return apply();

      const x = event?.clientX ?? window.innerWidth / 2;
      const y = event?.clientY ?? 0;
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const transition = document.startViewTransition(apply);
      transition.ready.then(() => {
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 600, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' }
        );
      });
    },
    [theme]
  );

  // --- Toasts ---
  const notify = useCallback((message, tone = 'success', badge = null) => {
    const id = ++toastId.current;
    setToasts((list) => [...list.slice(-2), { id, message, tone, badge }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), badge ? 5000 : 3800);
  }, []);

  const dismissToast = useCallback((id) => setToasts((list) => list.filter((t) => t.id !== id)), []);
  const celebrate = useCallback(() => setCelebration((n) => n + 1), []);

  // --- Actions ---
  // Calls the server and stores the fresh state it sends back.
  // Errors become a toast unless `inline` is set (forms show their own error message instead).
  const act = useCallback(
    async (method, path, body, { inline = false, quiet = false } = {}) => {
      try {
        const res = await api[method](path, body);
        const before = new Set((stateRef.current?.badges ?? []).filter((b) => b.earned).map((b) => b.id));
        if (res.state) setState(res.state);
        if (res.message && !quiet) notify(res.message);

        // Any badge that just unlocked gets its own pop-up and a little confetti.
        const unlocked = (res.state?.badges ?? []).filter((b) => b.earned && !before.has(b.id));
        unlocked.forEach((badge) => notify(`Badge unlocked: ${badge.name}`, 'badge', badge));
        if (res.celebrate || unlocked.length) celebrate();
        return res;
      } catch (error) {
        if (!inline) notify(error.message, 'error');
        throw error;
      }
    },
    [notify, celebrate]
  );

  const value = useMemo(
    () => ({ state, loadError, load, page, go, act, notify, toasts, dismissToast, celebration, celebrate, theme, toggleTheme }),
    [state, loadError, load, page, go, act, notify, toasts, dismissToast, celebration, celebrate, theme, toggleTheme]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
