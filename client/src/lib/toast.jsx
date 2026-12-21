// Small notifications store. Components subscribe to push messages in the
// bottom-right of the screen. Used for "Order Ready" alerts on the server's
// phone and "New Order" toasts on the kitchen display.

import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { IconClose } from '../components/icons';

const ToastCtx = createContext(null);

let nextId = 1;

const BAR = {
  success: 'bg-ok',
  error:   'bg-hot',
  warning: 'bg-accent',
  info:    'bg-ink'
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const push = useCallback((toast) => {
    const id = nextId++;
    const t = { id, kind: 'info', ttl: 4000, ...toast };
    setToasts((cur) => [...cur, t]);
    if (t.ttl > 0) setTimeout(() => setToasts((cur) => cur.filter((x) => x.id !== id)), t.ttl);
    return id;
  }, []);

  const dismiss = useCallback((id) => setToasts((cur) => cur.filter((x) => x.id !== id)), []);

  const api = useMemo(() => ({
    push,
    success: (title, message) => push({ kind: 'success', title, message }),
    info:    (title, message) => push({ kind: 'info',    title, message }),
    warn:    (title, message) => push({ kind: 'warning', title, message, ttl: 6000 }),
    error:   (title, message) => push({ kind: 'error',   title, message, ttl: 6000 }),
    dismiss
  }), [push, dismiss]);

  return (
    <ToastCtx.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed inset-x-3 bottom-3 z-50 flex flex-col items-stretch gap-2 sm:inset-x-auto sm:bottom-5 sm:right-5 sm:items-end">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="animate-slideup pointer-events-auto flex w-full items-stretch overflow-hidden rounded-[12px] border border-line bg-card text-ink shadow-[0_26px_40px_-24px_rgba(18,20,23,0.55)] sm:w-[340px]"
          >
            <div className={'w-1.5 shrink-0 ' + (BAR[t.kind] || BAR.info)} />
            <div className="min-w-0 flex-1 px-3.5 py-3">
              <div className="font-display text-[14px] font-bold leading-tight">{t.title}</div>
              {t.message ? <div className="mt-0.5 text-[12.5px] leading-snug text-muted">{t.message}</div> : null}
            </div>
            <button
              onClick={() => dismiss(t.id)}
              aria-label="Dismiss notification"
              className="px-3 text-faint transition-colors hover:text-ink"
            >
              <IconClose size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

export function useToast() { return useContext(ToastCtx); }
