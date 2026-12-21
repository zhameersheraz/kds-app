// KDS order card - a ticket on the pass. The left bar is the wait clock:
// green under 5 minutes, amber from 5, red from 10. A ready ticket pulses green.
// Respects viewer role - kitchen never sees a dead "Mark Served" button.

import React, { useEffect, useState } from 'react';
import { waitBucket, elapsedLabel } from '../lib/format';
import { fmt } from '../lib/currency';
import { printKitchenTicket } from '../lib/printTicket';
import StatusBadge from './StatusBadge';
import { IconPrinter, IconArrowRight } from './icons';

const BAR = {
  fresh: 'bg-ok',
  warm:  'bg-accent',
  late:  'bg-hot'
};

export default function OrderCard({ order, onStatus, viewerRole }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const bucket = order.status === 'ready' ? 'fresh' : waitBucket(order.created_at);
  const ready = order.status === 'ready';

  // Decide the next-step button based on viewer role.
  // - kitchen: only pending -> preparing, preparing -> ready
  // - server/admin: pending -> preparing, preparing -> ready, ready -> served
  const kitchenAllowed = ['preparing', 'ready'];
  const nextRaw = {
    pending:   'preparing',
    preparing: 'ready',
    ready:     'served'
  }[order.status];

  const canActOnNext =
    nextRaw &&
    (viewerRole === 'admin' ||
      (viewerRole === 'kitchen' && kitchenAllowed.includes(nextRaw)) ||
      (viewerRole === 'server'  && nextRaw === 'served'));

  const next = canActOnNext ? nextRaw : null;

  const nextLabel = {
    preparing: 'Start Preparing',
    ready:     'Mark Ready',
    served:    'Mark Served'
  }[next];

  return (
    <article className={'ticket relative overflow-hidden ' + (ready ? 'animate-ready-glow' : '')}>
      <div className={'absolute left-0 top-0 bottom-0 w-[5px] ' + BAR[bucket]} aria-hidden />

      <header className="pl-5 pr-4 pt-3.5 pb-3 flex items-start justify-between gap-2 border-b border-line">
        <div>
          <div className="label">Table</div>
          <div className="display text-[34px] leading-none mt-1">#{order.table_number}</div>
        </div>
        <div className="text-right">
          <StatusBadge status={order.status} />
          <div className="mt-2 flex items-center gap-1.5 justify-end font-mono text-[11px] text-muted tabular-nums">
            <span className={'inline-block h-1.5 w-1.5 rounded-full ' + BAR[bucket]} aria-hidden />
            <span>{elapsedLabel(order.created_at, order.status === 'served' ? order.updated_at : null)}</span>
          </div>
        </div>
      </header>

      <ol className="pl-5 pr-4 py-3.5 space-y-1.5 font-mono text-[13.5px] leading-snug">
        {order.items.map((it) => (
          <li key={it.id}>
            <span className="inline-block w-7 font-bold text-right tabular-nums">{it.qty}x</span>
            <span className="ml-2">{it.name}</span>
            {it.notes ? (
              <div className="ml-9 mt-0.5 text-[11.5px] text-muted">- {it.notes}</div>
            ) : null}
          </li>
        ))}
      </ol>

      {order.notes ? (
        <div className="ml-5 mr-4 mb-3.5 px-3 py-2 rounded-[10px] border border-accent/60 bg-accent/15">
          <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent-ink">Note</div>
          <div className="text-[13px] mt-0.5">{order.notes}</div>
        </div>
      ) : null}

      <footer className="pl-5 pr-4 py-2.5 border-t border-line flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="font-mono text-[13px] font-semibold">{fmt(order.total)}</div>
          <div className="text-[11px] text-muted truncate hidden sm:block">{order.server_name}</div>
          <button
            className="btn-quiet btn-sm w-8 px-0 rounded-[8px] text-muted hover:text-ink shrink-0"
            onClick={() => printKitchenTicket(order)}
            title="Print ticket"
            aria-label="Print ticket"
          >
            <IconPrinter size={14} />
          </button>
        </div>

        {next ? (
          <button
            className={
              next === 'preparing' ? 'btn-ghost btn-sm !border-ink' :
              next === 'ready'     ? 'btn-ok btn-sm' :
                                     'btn-primary btn-sm'
            }
            onClick={() => onStatus(order, next)}
          >
            {nextLabel}
            <IconArrowRight size={13} />
          </button>
        ) : nextRaw && ready && viewerRole === 'kitchen' ? (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted">
            Awaiting server
          </span>
        ) : (
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            {order.status === 'served' ? 'Completed' : order.status === 'cancelled' ? 'Cancelled' : '-'}
          </span>
        )}
      </footer>
    </article>
  );
}
