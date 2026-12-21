// ServerStatus - server's phone view of their active orders.
// Server can cancel their own pending orders, mark ready ones as served.

import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useToast } from '../lib/toast';
import { useSocketEvent } from '../lib/useSocketEvent';
import { useAuth } from '../lib/store';
import { useCurrency, fmt } from '../lib/currency';
import { elapsedLabel } from '../lib/format';
import { printCustomerReceipt } from '../lib/printTicket';
import { chime } from '../lib/chime';
import TopBar from '../components/TopBar';
import StatusBadge from '../components/StatusBadge';
import Modal from '../components/Modal';
import { IconPrinter, IconPlus, IconBell, IconCheck, IconClose } from '../components/icons';

const BAR = {
  pending:   'bg-accent',
  preparing: 'bg-ink',
  ready:     'bg-ok'
};

export default function ServerStatus() {
  const toast = useToast();
  const { cur } = useCurrency();
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    api.myOrders().then(setOrders).catch(() => toast.error('Failed to load'));
  }, []);

  useSocketEvent('new_order', (order) => {
    // The backend only emits new_order to the kitchen and admin rooms, so a
    // server never receives these. Kept as a no-op guard rather than dead code.
    if (order.server_id !== user?.id) return;
    setOrders((cur) => (cur.find((o) => o.id === order.id) ? cur : [order, ...cur]));
  });

  useSocketEvent('order_status_update', (order) => {
    // order_status_update is broadcast to EVERY socket, not just a role room.
    // Without this guard, with two servers on the floor every phone chimed for
    // every other server's tables. POS.jsx already had this check.
    if (order.server_id !== user?.id) return;
    setOrders((cur) => {
      const i = cur.findIndex((o) => o.id === order.id);
      if (i < 0) return cur;
      const next = [...cur];
      next[i] = order;
      return next;
    });
    if (order.status === 'ready') {
      toast.success(`Table ${order.table_number} is ready`, 'Pick it up from the kitchen.');
      chime();
    }
  });

  async function setStatus(order, next) {
    try {
      await api.setStatus(order.id, next);
    } catch (e) {
      toast.error('Could not update', e.message);
    }
  }

  const active = orders.filter((o) => o.status !== 'served' && o.status !== 'cancelled');
  const past   = orders.filter((o) => o.status === 'served');

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        title="My tables"
        subtitle={`${active.length} active order${active.length === 1 ? '' : 's'}`}
        back="/pos"
        right={<Link to="/pos" className="btn-ghost btn-sm"><IconPlus size={13} /> New order</Link>}
      />

      <main className="flex-1 max-w-2xl w-full mx-auto px-3 sm:px-5 py-4 space-y-3">
        {active.length === 0 ? (
          <div className="border border-dashed border-line rounded-[14px] px-5 py-10 text-center">
            <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-faint">No active orders yet</div>
            <div className="text-[13px] text-muted mt-1.5">Place an order from the POS to start.</div>
            <Link to="/pos" className="btn-primary btn-sm mt-4">
              <IconPlus size={13} /> New order
            </Link>
          </div>
        ) : null}

        {active.map((o) => <MyOrderRow key={o.id} order={o} cur={cur} onAction={setStatus} />)}

        {past.length > 0 ? (
          <details className="card px-4 py-3">
            <summary className="cursor-pointer select-none font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-muted hover:text-ink transition-colors">
              {past.length} completed today
            </summary>
            <div className="mt-2 divide-y divide-line">
              {past.map((o) => (
                <div key={o.id} className="py-2.5 flex items-center gap-2.5">
                  <span className="display text-[17px]">#{o.table_number}</span>
                  <span className="flex-1 text-[11.5px] text-muted">{o.items.length} items</span>
                  <button
                    className="btn-ghost btn-sm"
                    onClick={() => printCustomerReceipt(o)}
                    title="Print receipt"
                  >
                    <IconPrinter size={12} /> Receipt
                  </button>
                  <StatusBadge status={o.status} />
                </div>
              ))}
            </div>
          </details>
        ) : null}
      </main>
    </div>
  );
}

function MyOrderRow({ order, cur, onAction }) {
  const isReady = order.status === 'ready';
  const isPending = order.status === 'pending';
  const [confirmCancel, setConfirmCancel] = useState(false);

  function cancel() {
    setConfirmCancel(false);
    onAction(order, 'cancelled');
  }

  return (
    <div className={'ticket relative overflow-hidden ' + (isReady ? 'animate-ready-glow' : '')}>
      <div className={'absolute left-0 top-0 bottom-0 w-[5px] ' + (BAR[order.status] || BAR.preparing)} aria-hidden />

      <div className="pl-5 pr-4 py-3.5">
        <div className="flex items-center gap-2.5">
          <div className="display text-[28px] leading-none">#{order.table_number}</div>
          <StatusBadge status={order.status} />
          <div className="ml-auto text-right">
            <div className="font-mono text-[13px] font-semibold tabular-nums">{fmt(order.total)}</div>
            <div className="font-mono text-[10.5px] text-muted tabular-nums mt-0.5">{elapsedLabel(order.created_at)}</div>
          </div>
        </div>

        <ul className="mt-3 space-y-1 font-mono text-[13px] leading-snug">
          {order.items.map((it) => (
            <li key={it.id}>
              <span className="inline-block w-6 font-bold tabular-nums">{it.qty}x</span> {it.name}
              {it.notes ? <span className="text-muted text-[11.5px]"> - {it.notes}</span> : null}
            </li>
          ))}
        </ul>

        {order.notes ? (
          <div className="mt-3 px-3 py-2 rounded-[10px] border border-accent/60 bg-accent/15">
            <div className="font-mono text-[9px] font-semibold uppercase tracking-[0.16em] text-accent-ink">Note</div>
            <div className="text-[13px] mt-0.5">{order.notes}</div>
          </div>
        ) : null}

        {isReady ? (
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            <div className="flex-1 flex items-center gap-2 px-3 h-10 rounded-[10px] bg-ok/10 border border-ok/40 text-ok text-[13px] font-semibold">
              <IconBell size={15} /> Order ready. Run it to the table.
            </div>
            <button
              className="btn-primary"
              onClick={() => onAction(order, 'served')}
              title="Mark Served"
            >
              <IconCheck size={15} /> Served
            </button>
          </div>
        ) : null}

        {isPending ? (
          <div className="mt-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Waiting for the kitchen</span>
            <button
              className="btn-quiet btn-sm !text-hot hover:!bg-hot/10"
              onClick={() => setConfirmCancel(true)}
              title="Cancel this pending order"
            >
              <IconClose size={13} /> Cancel order
            </button>
          </div>
        ) : null}

        {order.status === 'preparing' ? (
          <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.14em] text-faint">Being prepared</div>
        ) : null}
      </div>

      <Modal
        open={confirmCancel}
        onClose={() => setConfirmCancel(false)}
        title="Cancel order?"
        footer={
          <>
            <button className="btn-ghost" onClick={() => setConfirmCancel(false)}>Keep it</button>
            <button className="btn-danger" onClick={cancel}>Yes, cancel</button>
          </>
        }
      >
        Order for table <strong>#{order.table_number}</strong> ({order.items.length} item{order.items.length === 1 ? '' : 's'}) will be cancelled. It will not be sent to the kitchen if it has not been already.
      </Modal>
    </div>
  );
}
