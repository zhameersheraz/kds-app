// Signup page. Open registration for staff accounts: the first account on a
// fresh database becomes admin automatically; every later signup is server
// or kitchen.

import React, { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { useAuth } from '../lib/store';
import { IconEye, IconEyeOff, IconKitchen, IconReceipt } from '../components/icons';
import AuthAside from '../components/AuthAside';
import Brand from '../components/Brand';

// Admin was offered here as a one-click option, and the backend honoured it.
// On a publicly reachable app that made every admin screen one POST away.
const ROLES = [
  { value: 'server',  label: 'Server',  desc: 'Takes orders at the counter',       icon: <IconReceipt size={16} /> },
  { value: 'kitchen', label: 'Kitchen', desc: 'Prepares orders and marks ready',   icon: <IconKitchen size={16} /> }
];

export default function Signup() {
  const { user, signup } = useAuth();
  const nav = useNavigate();

  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [role, setRole] = useState('server');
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
    if (password.length < 8) { setErr('Password must be at least 8 characters'); return; }
    setBusy(true);
    try {
      await signup(name, username.trim(), password, role);
      nav('/');
    } catch (e) {
      const code = e?.data?.error;
      setErr(
        code === 'username_taken' ? 'That username is already in use' :
        code === 'weak_password'   ? 'Password must be at least 8 characters' :
        'Could not create account'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <AuthAside
        kicker="Open registration"
        title="Join the shift."
        body="Create a server or kitchen account and you land on the right screen. The first account on a fresh database becomes the admin."
      />

      <main className="flex items-center justify-center px-5 py-10 sm:py-14">
        <div className="w-full max-w-[400px]">
          <div className="mb-10 lg:hidden">
            <Brand to="/landing" size={28} />
          </div>

          <p className="label">New account</p>
          <h1 className="display mt-3 text-[40px]">Create an account</h1>
          <p className="mt-2 text-[14.5px] text-muted">Creates a server or kitchen account. An admin can promote you later.</p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <label className="block">
              <span className="label mb-1.5 block">Display name</span>
              <input
                id="name"
                name="name"
                className="field"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Juan dela Cruz"
                autoComplete="name"
              />
            </label>

            <label className="block">
              <span className="label mb-1.5 block">Username</span>
              <input
                id="username"
                name="username"
                className="field"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="juan"
                autoCapitalize="off"
                autoCorrect="off"
                autoComplete="username"
              />
            </label>

            <label className="block">
              <span className="label mb-1.5 block">Password</span>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPw ? 'text' : 'password'}
                  className="field pr-12"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  autoCapitalize="off"
                  autoCorrect="off"
                  autoComplete="new-password"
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

            <div>
              <span className="label mb-2 block">Role</span>
              <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Role">
                {ROLES.map((r) => {
                  const active = role === r.value;
                  return (
                    <button
                      key={r.value}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setRole(r.value)}
                      className={
                        'rounded-[12px] border p-3.5 text-left transition-colors ' +
                        (active
                          ? 'border-ink bg-card shadow-[inset_0_0_0_1px_rgb(var(--c-ink))]'
                          : 'border-line bg-transparent hover:border-ink/50')
                      }
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={
                            'grid h-8 w-8 place-items-center rounded-[8px] ' +
                            (active ? 'bg-ink text-accent' : 'bg-ink/[0.06] text-muted')
                          }
                        >
                          {r.icon}
                        </span>
                        <span
                          className={
                            'grid h-4 w-4 place-items-center rounded-full border-2 ' +
                            (active ? 'border-ink' : 'border-line')
                          }
                        >
                          {active ? <span className="h-2 w-2 rounded-full bg-accent" /> : null}
                        </span>
                      </div>
                      <div className="mt-2.5 font-display text-[15px] font-bold">{r.label}</div>
                      <div className="mt-0.5 text-[12px] leading-snug text-muted">{r.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {err ? (
              <div className="rounded-[10px] border border-hot/40 bg-hot/[0.07] px-3 py-2 text-[13px] font-medium text-hot">
                {err}
              </div>
            ) : null}

            <button
              className="btn-primary h-11 w-full text-[15px]"
              disabled={busy || !name || !username || !password}
              type="submit"
            >
              {busy ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="mt-6 text-center text-[14px] text-muted">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-ink underline decoration-accent decoration-2 underline-offset-4 hover:text-accent-ink">
              Sign in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
