// Admin dashboard - all orders, today's sales, top items.

import React, { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { useSocketEvent } from '../lib/useSocketEvent';
import TopBar from '../components/TopBar';
import StatusBadge from '../components/StatusBadge';
import { useCurrency, formatMoney } from '../lib/currency';
import { elapsedLabel } from '../lib/format';
import { IconRefresh, IconList, IconChart } from '../components/icons';

export default function Admin() {
  const toast = useToast();
  const { cur } = useCurrency();
  const [orders, setOrders] = useState([]);
  const [sales,  setSales]  = useState(null);
  const [status, setStatus] = useState('all');
  const [tab,    setTab]    = useState('overview');

  function loadAll() {
    api.allOrders(status === 'all' ? '' : status, 200).then(setOrders).catch(() => toast.error('Failed to load orders'));
    api.sales().then(setSales).catch(() => toast.error('Failed to load sales'));
  }

  useEffect(() => { loadAll(); /* eslint-disable-next-line */ }, [status]);
  useSocketEvent('new_order',          () => loadAll());
  useSocketEvent('order_status_update',() => loadAll());

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        title="Admin"
        subtitle={sales ? `${sales.totals.orders} orders today · ${formatMoney(sales.totals.revenue, cur)} revenue` : 'Loading...'}
        right={
          <button onClick={loadAll} className="btn-ghost btn-sm" title="Refresh">
            <IconRefresh size={13} /> Refresh
          </button>
        }
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-5 py-4 sm:py-5 space-y-6">
        <nav className="flex items-center gap-6 border-b border-line">
          <Tab active={tab === 'overview'} onClick={() => setTab('overview')} icon={<IconChart size={13} />}>Overview</Tab>
          <Tab active={tab === 'orders'}   onClick={() => setTab('orders')}   icon={<IconList size={13}  />}>Orders</Tab>
        </nav>

        {tab === 'overview' && sales ? (
          <Overview sales={sales} cur={cur} />
        ) : null}

        {tab === 'orders' ? (
          <OrdersTable orders={orders} status={status} setStatus={setStatus} cur={cur} />
        ) : null}
      </main>
    </div>
  );
}

function Tab({ active, onClick, icon, children }) {
  return (
    <button
      onClick={onClick}
      className={
        'flex items-center gap-1.5 py-2.5 -mb-px border-b-2 font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ' +
        (active ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink')
      }
    >
      {icon} {children}
    </button>
  );
}

function Overview({ sales, cur }) {
  const { totals, byStatus, week, topItems } = sales;
  const cards = [
    { label: "Today's orders",  value: totals.orders,                       size: 'sm', tone: 'light' },
    { label: "Today's revenue", value: formatMoney(totals.revenue, cur),    size: 'lg', tone: 'dark'  },
    { label: 'Pending now',     value: byStatus.find((b) => b.status === 'pending')?.count   || 0, size: 'sm', tone: 'light' },
    { label: 'Preparing now',   value: byStatus.find((b) => b.status === 'preparing')?.count || 0, size: 'sm', tone: 'light' }
  ];
  const maxRev = Math.max(...(topItems || []).map((i) => i.revenue), 1);

  return (
    <>
      <section>
        <h2 className="label mb-2.5">Today at a glance</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {cards.map((c) => (
            <div
              key={c.label}
              className={
                'p-4 min-w-0 ' +
                (c.tone === 'dark' ? 'card !bg-ink !border-ink text-paper' : 'card')
              }
            >
              <div className={'label truncate ' + (c.tone === 'dark' ? '!text-paper/55' : '')}>{c.label}</div>
              <div
                className={
                  'display mt-2 tabular-nums truncate ' +
                  (c.tone === 'dark' ? 'text-accent ' : '') +
                  (c.size === 'lg' ? 'text-[22px] sm:text-[26px] leading-none pt-1' : 'text-[30px] sm:text-[34px] leading-none')
                }
              >
                {c.value}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="label mb-2.5">Last 7 days</h2>
        <div className="card p-4 sm:p-5">
          <Spark week={week} cur={cur} />
        </div>
      </section>

      {topItems && topItems.length > 0 ? (
        <section>
          <h2 className="label mb-2.5">Top items today</h2>
          <div className="card px-4 sm:px-5 py-2">
            <ol className="divide-y divide-line">
              {topItems.map((it, i) => (
                <li key={it.name} className="py-3">
                  <div className="flex items-baseline gap-3">
                    <span className="font-mono text-[11px] text-faint w-5 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                    <span className="flex-1 text-[13.5px] font-medium truncate">{it.name}</span>
                    <span className="font-mono text-[11px] text-muted whitespace-nowrap">{it.qty} sold</span>
                    <span className="font-mono text-[13px] font-semibold tabular-nums w-24 text-right">{formatMoney(it.revenue, cur)}</span>
                  </div>
                  <div className="ml-8 mt-2 h-1 rounded-full bg-line overflow-hidden">
                    <div
                      className="h-full rounded-full bg-ink"
                      style={{ width: `${Math.max(4, (it.revenue / maxRev) * 100)}%` }}
                    />
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : null}
    </>
  );
}

function Spark({ week, cur }) {
  if (!week || week.length === 0) {
    return <div className="text-[13px] text-muted">No data yet</div>;
  }
  // The API only returns days that had orders. Pad the series to a continuous
  // 7-day window (UTC, matching SQLite's date('now')) so the line always reads
  // as a week, even on a fresh database with a single day of sales.
  const byDay = {};
  for (const d of week) byDay[d.day] = d;
  const now = new Date();
  const base = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const key = new Date(base - i * 86400000).toISOString().slice(0, 10);
    const hit = byDay[key];
    days.push({ day: key, orders: hit ? hit.orders : 0, revenue: hit ? Number(hit.revenue) : 0 });
  }
  const total = days.reduce((acc, d) => acc + d.revenue, 0);
  const max = Math.max(...days.map((d) => d.revenue), 1);
  const W = 600, H = 80, PAD_X = 24, PAD_Y = 12;
  const stepX = (W - PAD_X * 2) / Math.max(1, days.length - 1);
  const points = days.map((d, i) => {
    const x = PAD_X + i * stepX;
    const y = PAD_Y + (1 - d.revenue / max) * (H - PAD_Y * 2);
    return [x, y];
  });
  const line = points.map((p, i) => (i === 0 ? 'M' : 'L') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const area = line + ` L${points[points.length - 1][0].toFixed(1)},${H} L${points[0][0].toFixed(1)},${H} Z`;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 mb-2">
        <span className="text-[11.5px] text-muted">Daily revenue</span>
        <span className="font-mono text-[12.5px] font-semibold tabular-nums">{formatMoney(total, cur)}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H + 26}`} className="w-full h-auto" role="img" aria-label="Revenue over the last 7 days">
        <line x1={PAD_X} y1={H} x2={W - PAD_X} y2={H} className="stroke-line" strokeWidth="1" />
        <path d={area} className="fill-accent" opacity="0.16" />
        <path d={line} fill="none" className="stroke-ink" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {points.map(([x, y], i) => (
          <g key={i}>
            <circle cx={x} cy={y} r="3.5" className="fill-card stroke-ink" strokeWidth="2" />
            <text x={x} y={H + 17} fontSize="10" textAnchor="middle" className="fill-muted font-mono">{days[i].day.slice(5)}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

function OrdersTable({ orders, status, setStatus, cur }) {
  return (
    <section>
      <div className="flex items-center flex-wrap gap-3 mb-3.5">
        <h2 className="label">Filter by status</h2>
        <select
          className="h-9 px-3 pr-8 rounded-[10px] border border-line bg-card text-[13px] font-medium focus:outline-none focus:border-ink focus:ring-2 focus:ring-accent/40"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="preparing">Preparing</option>
          <option value="ready">Ready</option>
          <option value="served">Served</option>
          <option value="cancelled">Cancelled</option>
        </select>
        <span className="font-mono text-[11px] text-muted ml-auto">{orders.length} {orders.length === 1 ? 'row' : 'rows'}</span>
      </div>

      {orders.length === 0 ? (
        <div className="card p-10 text-center text-[13px] text-muted">No orders match the current filter.</div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="min-w-full text-[13px]">
            <thead className="border-b border-line bg-paper/60">
              <tr>
                <th className="text-left  px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Table</th>
                <th className="text-left  px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Server</th>
                <th className="text-left  px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Items</th>
                <th className="text-right px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Total</th>
                <th className="text-left  px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Status</th>
                <th className="text-left  px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Age</th>
                <th className="text-left  px-4 py-2.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Created</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-ink/[0.03] transition-colors">
                  <td className="px-4 py-2.5 display text-[15px]">#{o.table_number}</td>
                  <td className="px-4 py-2.5">{o.server_name}</td>
                  <td className="px-4 py-2.5 max-w-[260px] truncate text-muted">
                    {o.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold tabular-nums">{formatMoney(o.total, cur)}</td>
                  <td className="px-4 py-2.5"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-2.5 font-mono text-[11.5px] text-muted">{elapsedLabel(o.created_at, o.status === 'served' ? o.updated_at : null)}</td>
                  <td className="px-4 py-2.5 font-mono text-[11.5px] text-muted">{(o.created_at || '').replace('T', ' ').slice(0, 16)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
