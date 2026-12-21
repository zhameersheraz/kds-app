// TopBar - app shell header. Live clock + currency switch + sign out.
// Logout uses a confirmation modal.

import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/store';
import { useCurrency } from '../lib/currency';
import { IconClock, IconLogout, IconArrowLeft } from './icons';
import Brand from './Brand';
import Modal from './Modal';

export default function TopBar({ title, subtitle, back, right }) {
  const { user, logout } = useAuth();
  const { code, toggle } = useCurrency();
  const nav = useNavigate();

  const [now, setNow] = useState(() => formatNow());
  const [confirmLogout, setConfirmLogout] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(formatNow()), 1000);
    return () => clearInterval(id);
  }, []);

  function performLogout() {
    logout();
    setConfirmLogout(false);
    nav('/login');
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
        <div className="max-w-[1400px] mx-auto px-3 sm:px-5 py-2.5 flex items-center gap-2 sm:gap-3">
          {back ? (
            <Link
              to={back}
              className="btn-quiet h-9 w-9 px-0 rounded-[10px] shrink-0"
              aria-label="Back"
            >
              <IconArrowLeft size={18} />
            </Link>
          ) : (
            <Brand sub={null} size={28} />
          )}

          <div className="hidden sm:block h-7 w-px bg-line shrink-0" aria-hidden />

          <div className="flex-1 min-w-0">
            <h1 className="display text-[17px] sm:text-[19px] truncate">{title}</h1>
            {subtitle ? <div className="label mt-1 truncate !text-[9px] !tracking-[0.14em]">{subtitle}</div> : null}
          </div>

          {right ? <div className="hidden md:flex items-center gap-2 shrink-0">{right}</div> : null}

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            <div className="hidden lg:flex items-center gap-1.5 px-2 font-mono text-[11px] text-muted tabular-nums">
              <IconClock size={13} />
              <span>{now}</span>
            </div>

            <button
              onClick={toggle}
              className="h-8 px-3 rounded-full border border-line font-mono text-[11px] font-semibold tracking-wide text-ink hover:border-ink hover:bg-card transition-colors"
              title="Switch currency"
            >
              {code}
            </button>

            {user ? (
              <>
                <span className="chip border-line text-muted hidden xl:inline-flex capitalize">{user.role}</span>
                <button
                  className="btn-quiet h-9 w-9 px-0 rounded-[10px]"
                  onClick={() => setConfirmLogout(true)}
                  title="Sign out"
                  aria-label="Sign out"
                >
                  <IconLogout size={16} />
                </button>
              </>
            ) : null}
          </div>
        </div>

        {right ? (
          <div className="md:hidden px-3 pb-2.5 flex items-center gap-2 overflow-x-auto">{right}</div>
        ) : null}
      </header>

      <Modal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Sign out?"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setConfirmLogout(false)}>Cancel</button>
            <button className="btn-danger" onClick={performLogout}>Sign out</button>
          </>
        }
      >
        You will be returned to the sign-in screen. Any in-progress draft order on this device will be lost.
      </Modal>
    </>
  );
}

function formatNow() {
  const d = new Date();
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
}
