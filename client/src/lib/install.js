// "Install app" support. Browsers fire `beforeinstallprompt` when the app can be installed;
// we keep that event so a button can show the install dialog later.
import { useSyncExternalStore } from 'react';

let deferred = null;
const listeners = new Set();
const notify = () => listeners.forEach((fn) => fn());

// Called once at startup, before React renders, so the event is never missed.
export function captureInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferred = event;
    notify();
  });
  window.addEventListener('appinstalled', () => {
    deferred = null;
    notify();
  });
}

export function useInstallPrompt() {
  const canInstall = useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => Boolean(deferred)
  );

  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    deferred = null;
    notify();
  };

  return { canInstall, install };
}
