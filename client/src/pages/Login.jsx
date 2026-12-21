// Login page. Ink brand panel on the left, form on paper on the right.
// v6.1: restored "Create account" link, show/hide password button.

import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../lib/store';
import { IconEye, IconEyeOff } from '../components/icons';
import AuthAside from '../components/AuthAside';
import Brand from '../components/Brand';

// Quick-fill is a local-development affordance, so it is dev-only. It used to
// render unconditionally, which shipped every seeded password inside the
// production JS bundle for anyone who opened devtools.
//
// The admin row is here because in development that is still its password.
// On a real deployment the admin never gets it, see server/db.js: in
// production the admin password comes from KDS_ADMIN_PASSWORD or is
// generated and printed to the deploy log.
const DEMO = import.meta.env.DEV
  ? [
      { role: 'Server',  username: 'server',  password: 'ServerPass!2026-KDS' },
      { role: 'Kitchen', username: 'kitchen', password: 'KitchenPass!2026-KDS' },
      { role: 'Admin',   username: 'zham',    password: 'ZhamAdmin!2026-KDS'  }
    ]
  : [];

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(null);

  if (user) {
    if (user.role === 'kitchen') return <Navigate to="/kds" replace />;
    if (user.role === 'admin')   return <Navigate to="/admin" replace />;
    return <Navigate to="/pos" replace />;
  }

  async function submit(e) {
    e.preventDefault();
    setErr(null);
    setBusy(true);
    try {
      // Signup normalises to lowercase, so login has to as well. Otherwise a
      // user who registered as "Juan" could never sign back in as "Juan".
      await login(username.trim().toLowerCase(), password);
      nav('/');
    } catch (_) {
      setErr('Invalid credentials');
    } finally {
      setBusy(false);
    }
  }

  function quick(p) {
    setUsername(p.username);
    setPassword(p.password);
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <AuthAside
        kicker="Welcome back"
        title="Clarity, not chaos."
        body="Sign in to take orders at the counter, watch the pass, or read the day's numbers."
      />

      <main className="flex items-center justify-center px-5 py-10 sm:py-14">
        <div className="w-full max-w-[400px]">
          <div className="mb-10 lg:hidden">
            <Brand to="/landing" size={28} />
          </div>

          <p className="label">Staff sign in</p>
          <h1 className="display mt-3 text-[40px]">Sign in</h1>
          <p className="mt-2 text-[14.5px] text-muted">Use your account to start taking or preparing orders.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="label mb-1.5 block">Username</span>
              {/* name and id were missing, so nothing here was fillable by a
                  password manager or by Chrome's own autofill. */}
              <input
                id="username"
                name="username"
                autoComplete="username"
                className="field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="server"
                autoCapitalize="off"
                autoCorrect="off"
              />
            </label>

            <label className="block">
              <span className="label mb-1.5 block">Password</span>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  type={showPw ? 'text' : 'password'}
                  className="field pr-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  autoCapitalize="off"
                  autoCorrect="off"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-1.5 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-ink/5 hover:text-ink"
                  title={showPw ? 'Hide password' : 'Show password'}
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                </button>
              </div>
            </label>

            {err ? (
              <div className="rounded-[10px] border border-hot/40 bg-hot/[0.07] px-3 py-2 text-[13px] font-medium text-hot">
                {err}
              </div>
            ) : null}

            <button
              className="btn-primary h-11 w-full text-[15px]"
              disabled={busy || !username || !password}
              type="submit"
            >
              {busy ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="mt-6 text-center text-[14px] text-muted">
            No account yet?{' '}
            <Link to="/signup" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent-ink">
              Create one
            </Link>
          </p>

          {DEMO.length > 0 ? (
            <div className="mt-10 border-t border-dashed border-line pt-5">
              <div className="label">Demo accounts · dev only · click to fill</div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {DEMO.map((p) => (
                  <button
                    key={p.username}
                    type="button"
                    onClick={() => quick(p)}
                    className="group rounded-[10px] border border-line bg-card px-3 py-2.5 text-left transition-colors hover:border-ink"
                  >
                    <div className="font-mono text-[9.5px] font-semibold uppercase tracking-[0.12em] text-accent-ink">{p.role}</div>
                    <div className="mt-0.5 font-mono text-[11px] text-muted group-hover:text-ink">{p.username}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}
