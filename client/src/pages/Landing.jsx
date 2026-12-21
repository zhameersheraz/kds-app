// Landing page, shown to anyone visiting before login.
// The hero carries a live board preview built from real markup, not an
// illustration. Everything below it is the actual app: screenshots from the
// running build, the pipeline it follows, and what it does.

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import Brand, { Mark } from '../components/Brand';
import { clockNow } from '../lib/format';
import {
  IconArrowRight, IconArrowUpRight, IconBell, IconChart, IconKitchen,
  IconPrinter, IconReceipt, IconServer, IconUser
} from '../components/icons';

export default function Landing() {
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 480);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function scrollTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function scrollToId(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div className="min-h-screen bg-paper text-ink">
      <Nav onNav={scrollToId} />
      <Hero />
      <Pipeline />
      <Screens />
      <HowItWorks />
      <Features />
      <Footer />
      <BackToTop visible={showTop} onClick={scrollTop} />
    </div>
  );
}

function Nav({ onNav }) {
  const links = [
    { id: 'about', label: 'Overview' },
    { id: 'screens', label: 'The screens' },
    { id: 'how', label: 'How it works' },
    { id: 'features', label: 'Features' }
  ];
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Brand to="/landing" sub="Kitchen Display System" size={28} />
        <nav className="ml-4 hidden items-center gap-6 md:flex" aria-label="Sections">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => onNav(l.id)}
              className="font-mono text-[10.5px] font-medium uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink"
            >
              {l.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          <Link to="/login" className="btn-quiet btn-sm">Sign in</Link>
          <Link to="/signup" className="btn-primary btn-sm">Get started</Link>
        </div>
      </div>

      {/* Below md the section links move to their own scrollable row so a
          phone can still reach every section without a hamburger. */}
      <nav className="overflow-x-auto border-t border-line/70 md:hidden" aria-label="Sections">
        <div className="mx-auto flex h-10 max-w-6xl items-center gap-5 whitespace-nowrap px-4 sm:px-6">
          {links.map((l) => (
            <button
              key={l.id}
              onClick={() => onNav(l.id)}
              className="font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
            >
              {l.label}
            </button>
          ))}
        </div>
      </nav>
    </header>
  );
}

// One scroll listener and one animation frame for the whole page, not one per
// revealed element. The elements waiting are held in a single set.
const waiting = new Set();
let frame = 0;
let listening = false;

function pump() {
  frame = 0;
  const limit = window.innerHeight * 0.94;
  for (const node of Array.from(waiting)) {
    // Top edge above the limit, not "intersecting". An element the reader has
    // already scrolled past is above the viewport, and an observer that only
    // fires on intersection never reports it, so anything skipped over stayed
    // at zero opacity forever.
    if (node.getBoundingClientRect().top < limit) {
      waiting.delete(node);
      node.__reveal();
    }
  }
  if (waiting.size) schedule();
  else stopListening();
}

function schedule() {
  if (frame) return;
  frame = requestAnimationFrame(pump);
}

function startListening() {
  if (listening) return;
  listening = true;
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
}

function stopListening() {
  if (!listening || waiting.size) return;
  listening = false;
  window.removeEventListener('scroll', schedule);
  window.removeEventListener('resize', schedule);
}

function Reveal({ children, as: As = 'div', className = '', delay = 0 }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setShown(true);
      return;
    }

    node.__reveal = () => setShown(true);
    waiting.add(node);
    startListening();
    schedule();

    return () => {
      waiting.delete(node);
      delete node.__reveal;
      stopListening();
    };
  }, []);

  return (
    <As
      ref={ref}
      className={
        'transition-[opacity,transform] duration-500 ease-out ' +
        (shown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4') +
        ' ' + className
      }
      style={{ transitionDelay: shown ? `${delay}ms` : '0ms' }}
    >
      {children}
    </As>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(55% 45% at 78% 12%, rgb(244 168 22 / 0.16), transparent 70%)' }}
        aria-hidden
      />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12 lg:py-20">
        <Reveal>
          <p className="inline-flex items-center gap-2.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-muted">
            <span className="h-1.5 w-1.5 rounded-[2px] bg-accent" aria-hidden />
            Kitchen Display System + Point of Sale
          </p>
          <h1 className="display mt-5 text-[clamp(44px,6.4vw,82px)]">
            Run your kitchen with{' '}
            <span className="relative inline-block">
              <span
                className="absolute inset-x-[-0.08em] inset-y-[0.09em] -rotate-[1.5deg] rounded-[0.16em] bg-accent"
                aria-hidden
              />
              <span className="relative">clarity</span>
            </span>
            , not chaos.
          </h1>
          <p className="mt-6 max-w-[46ch] text-[16px] leading-relaxed text-muted sm:text-[17px]">
            Orders move from the counter to the kitchen to the table, live on every device.
            No paper slips, no shouting across the pass.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link to="/signup" className="btn-primary btn-lg">
              Create an account <IconArrowRight size={16} />
            </Link>
            <Link to="/login" className="btn-ghost btn-lg">Sign in</Link>
          </div>

          <ul className="mt-10 grid max-w-md grid-cols-2 gap-x-8 gap-y-5 border-t border-line pt-6 sm:grid-cols-4">
            {[
              ['3', 'Screens'],
              ['1', 'Shared database'],
              ['0', 'Paper tickets'],
              ['Live', 'Socket sync']
            ].map(([value, label]) => (
              <li key={label}>
                <b className="block font-display text-[26px] font-extrabold leading-none tracking-[-0.03em]">{value}</b>
                <span className="mt-1.5 block font-mono text-[9px] uppercase tracking-[0.14em] text-muted">{label}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={140}>
          <PassBoard />
        </Reveal>
      </div>
    </section>
  );
}

function fmtTimer(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

const BOARD_RAILS = [
  {
    key: 'pending',
    title: 'Pending',
    dot: 'bg-accent',
    tickets: [
      { table: '12', ago: 134, lines: ['2× Classic Cheeseburger', '1× French Fries'], note: 'No onions' },
      { table: '15', ago: 26, lines: ['1× Veggie Burger', '1× Iced Tea'] }
    ]
  },
  {
    key: 'preparing',
    title: 'Preparing',
    dot: 'bg-ink',
    tickets: [
      { table: '09', ago: 292, lines: ['1× Smokehouse Burger', '1× Cola'] }
    ]
  },
  {
    key: 'ready',
    title: 'Ready',
    dot: 'bg-ok',
    tickets: [
      { table: '07', ago: 41, lines: ['1× Chicken Sandwich', '1× Lemonade'] }
    ]
  }
];

function PassBoard() {
  const start = useRef(Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const drift = Math.floor((now - start.current) / 1000);

  return (
    <div className="relative">
      <div className="ticket p-3 sm:p-4">
        <div className="mb-3 flex items-center gap-2.5 px-1">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]">The pass</span>
          <span className="flex items-center gap-1.5 font-mono text-[10px] text-muted">
            <i className="h-1.5 w-1.5 rounded-full bg-ok animate-blink" aria-hidden />
            Live
          </span>
          <span className="ml-auto font-mono text-[11px] font-semibold tabular-nums text-ink/80">{clockNow()}</span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
          {BOARD_RAILS.map((rail) => (
            <div key={rail.key} className="min-w-0 rounded-[12px] border border-line bg-paper p-1.5 sm:p-2">
              <div className="mb-1.5 flex items-center gap-1.5 px-0.5">
                <i className={'h-1.5 w-1.5 shrink-0 rounded-full ' + rail.dot} aria-hidden />
                <span className="truncate font-mono text-[9px] font-semibold uppercase tracking-[0.12em]">{rail.title}</span>
                <span className="ml-auto font-mono text-[9px] font-semibold text-muted">{rail.tickets.length}</span>
              </div>
              <div className="space-y-1.5">
                {rail.tickets.map((t) => {
                  const sec = t.ago + drift;
                  const warm = sec >= 300;
                  const late = sec >= 600;
                  const pct = Math.min(100, Math.round((sec / 600) * 100));
                  const timerTone = late ? 'text-hot' : warm ? 'text-accent-ink' : 'text-muted';
                  const barTone = late ? 'bg-hot' : warm ? 'bg-accent' : 'bg-ok';
                  return (
                    <div
                      key={t.table}
                      className={
                        'rounded-[10px] border bg-card p-2 shadow-[0_10px_18px_-14px_rgba(18,20,23,0.5)] ' +
                        (rail.key === 'ready' ? 'border-ok/60' : 'border-line')
                      }
                    >
                      <div className="flex items-start justify-between gap-1">
                        <span className="font-mono text-[19px] font-bold leading-none tracking-[-0.04em]">#{t.table}</span>
                        <span className={'font-mono text-[10px] font-semibold tabular-nums ' + timerTone}>{fmtTimer(sec)}</span>
                      </div>
                      <div className="mt-2 h-1 overflow-hidden rounded-full bg-ink/[0.08]">
                        <div className={'h-full rounded-full ' + barTone} style={{ width: pct + '%' }} />
                      </div>
                      <ul className="mt-2 space-y-0.5 font-mono text-[9px] leading-snug text-ink/75 sm:text-[9.5px]">
                        {t.lines.map((l) => <li key={l}>{l}</li>)}
                      </ul>
                      {t.note ? (
                        <div className="mt-1.5 inline-block rounded-[4px] bg-accent/30 px-1.5 py-0.5 font-mono text-[8px] font-semibold uppercase tracking-wider text-accent-ink">
                          {t.note}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 flex items-center justify-between px-1 font-mono text-[9.5px] uppercase tracking-[0.14em] text-faint">
        <span>/kds · board preview</span>
        <span>3 rails</span>
      </div>
    </div>
  );
}

function Pipeline() {
  const nodes = [
    {
      n: '01',
      title: 'Counter',
      path: '/pos',
      icon: <IconReceipt size={19} />,
      body: 'The server takes the order on a tablet or laptop: tap dishes from the menu grid, set the table and a note, send it to the kitchen.'
    },
    {
      n: '02',
      title: 'Kitchen',
      path: '/kds',
      icon: <IconKitchen size={19} />,
      body: 'The ticket lands in Pending with a chime. The chef moves it to Preparing and then Ready, and the wait bar shows how long it has been sitting.'
    },
    {
      n: '03',
      title: 'Table',
      path: '/server-status',
      icon: <IconBell size={19} />,
      body: 'Ready orders light up on the server\'s phone. Tap served when the food hits the table; the whole shift is logged for the end-of-day report.'
    }
  ];
  return (
    <section id="about" className="border-b border-line">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-[0.92fr_1.08fr] lg:gap-16">
        <Reveal>
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent-ink">What is KDS</p>
          <h2 className="display mt-3 text-[clamp(32px,4.2vw,48px)]">One order, three screens, zero paper.</h2>
          <p className="mt-5 max-w-[46ch] text-[15.5px] leading-relaxed text-muted">
            KDS is a small, self-contained web app for restaurants and cafes. One Node process,
            one SQLite file and one URL serve the point of sale, the kitchen display and the
            admin reports, all kept in step by Socket.IO.
          </p>
          <p className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.12em] text-faint">
            React · Node.js · Socket.IO · SQLite
          </p>
        </Reveal>

        <Reveal delay={120}>
          <ol className="space-y-3">
            {nodes.map((s) => (
              <li key={s.n} className="flex gap-4 rounded-[16px] border border-line bg-card p-4 sm:gap-5 sm:p-5">
                <div className="grid h-11 w-11 shrink-0 place-items-center rounded-[10px] bg-ink text-accent">
                  {s.icon}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <span className="font-mono text-[10.5px] font-semibold text-accent-ink">{s.n}</span>
                    <h3 className="font-display text-[19px] font-bold tracking-[-0.02em]">{s.title}</h3>
                    <span className="ml-auto rounded-full border border-line px-2.5 py-0.5 font-mono text-[9.5px] text-muted">{s.path}</span>
                  </div>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

function Screens() {
  const shots = [
    {
      id: 'kds', label: 'Kitchen display', path: '/kds', src: '/screenshots/kds.png',
      note: 'Three rails, wait-time heat bars, a chime on every new ticket.'
    },
    {
      id: 'pos', label: 'Point of sale', path: '/pos', src: '/screenshots/pos.jpg',
      note: 'Menu grid on the left, the live ticket on the right.'
    },
    {
      id: 'admin', label: 'Admin', path: '/admin', src: '/screenshots/admin.png',
      note: 'Today at a glance, seven-day revenue, top sellers.'
    }
  ];
  const [wide, ...pair] = shots;
  return (
    <section id="screens" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent-ink">The actual screens</p>
              <h2 className="display mt-2.5 text-[clamp(30px,3.8vw,44px)]">This is the app, not a mockup.</h2>
            </div>
            <p className="max-w-[38ch] text-[14px] leading-relaxed text-muted">
              Every picture below is the running build with real orders in it: same process,
              same database, same three screens.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <Shot shot={wide} index={0} />
        </Reveal>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {pair.map((s, i) => (
            <Reveal key={s.id} delay={i * 100}>
              <Shot shot={s} index={i + 1} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Shot({ shot, index }) {
  return (
    <figure className="overflow-hidden rounded-[16px] border border-line bg-card">
      <figcaption className="flex items-center gap-3 border-b border-line px-4 py-3 sm:px-5">
        <span className="font-mono text-[10px] font-semibold text-accent-ink">0{index + 1}</span>
        <span className="font-display text-[15px] font-bold tracking-[-0.01em]">{shot.label}</span>
        <span className="font-mono text-[10px] text-faint">{shot.path}</span>
      </figcaption>
      <img
        src={shot.src}
        alt={`The ${shot.label.toLowerCase()} screen of KDS with live orders`}
        loading="lazy"
        className="block w-full"
      />
      <p className="border-t border-line px-4 py-2.5 text-[12.5px] text-muted sm:px-5">{shot.note}</p>
    </figure>
  );
}

function HowItWorks() {
  const steps = [
    {
      n: '01',
      path: '/pos',
      title: 'Server takes the order',
      body: 'Pick items from the menu, attach a table number and a note for allergies or special requests, then send to kitchen with one tap.'
    },
    {
      n: '02',
      path: '/kds',
      title: 'Kitchen prepares it',
      body: 'Tickets appear in Pending with a chime. The chef moves them to Preparing, then Ready, and the wait bar turns amber and red if a ticket sits too long.'
    },
    {
      n: '03',
      path: '/server-status',
      title: 'Server runs it',
      body: 'Ready tickets light up on the server\'s screen. Tap Served when the food hits the table. The whole flow is logged for end-of-day reports.'
    }
  ];
  return (
    <section id="how" className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <div className="mb-10 flex flex-col gap-4 sm:mb-14 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent">How it works</p>
              <h2 className="display mt-2.5 text-[clamp(30px,3.8vw,44px)]">Three screens, one shared truth.</h2>
            </div>
            <p className="max-w-[36ch] text-[14px] leading-relaxed text-paper/60">
              One database, one socket. What the server sends is on the kitchen screen before
              the tablet leaves the table.
            </p>
          </div>
        </Reveal>

        <div className="grid gap-4 sm:gap-5 md:grid-cols-3">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 110}>
              <div className="flex h-full flex-col rounded-[16px] border border-paper/10 bg-paper/[0.045] p-6">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.1em] text-accent">{s.n}</span>
                  <span className="rounded-full border border-paper/15 px-2.5 py-0.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-paper/50">
                    {s.path}
                  </span>
                </div>
                <h3 className="display mt-6 text-[23px] text-paper">{s.title}</h3>
                <p className="mt-2.5 text-[14px] leading-relaxed text-paper/65">{s.body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { icon: <IconBell size={18} />,    title: 'Real-time sync',       body: 'Socket.IO pushes new orders and status changes the instant they happen. No refresh button.' },
    { icon: <IconUser size={18} />,    title: 'Three roles',          body: 'Server takes orders. Kitchen prepares them. Admin sees everything and tracks revenue.' },
    { icon: <IconPrinter size={18} />, title: 'Thermal-print tickets', body: 'Kitchen ticket and customer receipt both render to a print-ready 80mm layout.' },
    { icon: <IconReceipt size={18} />, title: 'Currency aware',       body: 'Menu prices in PHP, switch to USD on the fly. The conversion rate stays fixed per session.' },
    { icon: <IconChart size={18} />,   title: 'Today and last 7 days', body: 'Admin dashboard tracks today\'s orders, revenue, top sellers and the past week.' },
    { icon: <IconServer size={18} />,  title: 'Self-hosted, no fees', body: 'One Node.js process, one SQLite file, one URL. Deploy free on Render or any Node host.' }
  ];
  return (
    <section id="features" className="border-b border-line">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <Reveal>
          <div className="mb-10 flex flex-col gap-4 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent-ink">Features</p>
              <h2 className="display mt-2.5 text-[clamp(30px,3.8vw,44px)]">Everything a small kitchen needs.</h2>
            </div>
            <p className="max-w-[36ch] text-[14px] leading-relaxed text-muted">
              Nothing you have to train a shift on, and nothing that needs a monthly plan.
            </p>
          </div>
        </Reveal>

        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {items.map((it, i) => (
            <Reveal key={it.title} delay={(i % 3) * 90}>
              <div className="flex h-full gap-4 rounded-[16px] border border-line bg-card p-5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-[10px] bg-ink text-accent">
                  {it.icon}
                </div>
                <div>
                  <h3 className="font-display text-[17px] font-bold tracking-[-0.015em]">{it.title}</h3>
                  <p className="mt-1.5 text-[13.5px] leading-relaxed text-muted">{it.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <Reveal as="footer" className="bg-ink text-paper">
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-16 sm:px-6 sm:pt-20">
        <div className="flex flex-col gap-10 border-b border-paper/10 pb-12 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-accent">
              Open registration · three roles · one URL
            </p>
            <h2 className="display mt-4 max-w-[15ch] text-[clamp(38px,5vw,62px)]">Put the pass on a screen.</h2>
            <p className="mt-5 max-w-[44ch] text-[15px] leading-relaxed text-paper/65">
              A small, real-time kitchen display and POS system. Sign up as a server or kitchen
              account, or start from the demo logins on the sign-in page.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/signup" className="btn-accent btn-lg">
                Create an account <IconArrowRight size={16} />
              </Link>
              <Link
                to="/login"
                className="inline-flex h-12 items-center justify-center rounded-[12px] border border-paper/25 px-5 text-[15px] font-semibold text-paper transition-colors hover:border-paper hover:bg-paper/10"
              >
                Sign in
              </Link>
            </div>
          </div>

          <div className="flex items-end gap-4">
            <Mark size={60} onDark />
            <div className="leading-none">
              <div className="font-display text-[60px] font-extrabold tracking-[-0.05em]">KDS</div>
              <div className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-paper/45">
                Kitchen Display System
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 font-mono text-[10px] uppercase tracking-[0.12em] text-paper/45 sm:flex-row sm:items-center sm:justify-between">
          <span>v7 · React · SQLite · Socket.IO</span>
          <a
            href="https://github.com/zhameersheraz/kds-app"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-paper/60 transition-colors hover:text-paper"
          >
            Source on GitHub <IconArrowUpRight size={12} />
          </a>
        </div>
      </div>
    </Reveal>
  );
}

function BackToTop({ visible, onClick }) {
  return (
    <button
      onClick={onClick}
      aria-label="Back to top"
      title="Back to top"
      className={
        'fixed bottom-5 right-5 z-40 grid h-11 w-11 place-items-center rounded-full bg-ink text-accent shadow-[0_18px_30px_-16px_rgba(18,20,23,0.7)] transition-all duration-300 ' +
        (visible ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-3 opacity-0')
      }
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5" />
        <path d="m5 12 7-7 7 7" />
      </svg>
    </button>
  );
}
