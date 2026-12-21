// Order ticket (right side of POS). Running list, paper-form style.

import React, { useState } from 'react';
import { fmt } from '../lib/currency';
import { IconPlus, IconMinus, IconClose, IconReceipt } from './icons';

export default function OrderTicket({ tableNumber, setTableNumber, lines, setLines, notes, setNotes, onSubmit, busy }) {
  const [confirming, setConfirming] = useState(false);

  // The server records total = SUM(price * qty). This screen used to add an
  // 8% tax on top, so the server quoted the customer one number and the order
  // was stored, printed and reported as a different one. Show the same maths
  // the backend will store.
  const subtotal = lines.reduce((acc, l) => acc + l.qty * l.price, 0);
  const total = subtotal;
  const empty = lines.length === 0;
  const valid = !!tableNumber && !empty;

  function setQty(idx, qty) {
    const next = Math.max(1, Math.min(99, parseInt(qty, 10) || 1));
    setLines((cur) => cur.map((l, i) => i === idx ? { ...l, qty: next } : l));
  }
  function setNote(idx, value) {
    setLines((cur) => cur.map((l, i) => i === idx ? { ...l, notes: value } : l));
  }
  function remove(idx) {
    setLines((cur) => cur.filter((_, i) => i !== idx));
  }
  function clearAll() {
    setLines([]);
    setNotes('');
    setConfirming(false);
  }

  return (
    <aside className="ticket flex flex-col h-full overflow-hidden">
      <div className="px-4 pt-4 pb-3.5 border-b border-line space-y-3">
        <div className="flex items-center justify-between">
          <span className="label">Order ticket</span>
          <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-faint">
            {lines.length} {lines.length === 1 ? 'line' : 'lines'}
          </span>
        </div>

        <label className="block">
          <span className="label block mb-1.5">Table or customer</span>
          <input
            value={tableNumber}
            onChange={(e) => setTableNumber(e.target.value)}
            inputMode="numeric"
            placeholder="7"
            className="field font-mono text-[20px] font-semibold h-12"
          />
        </label>

        <label className="block">
          <span className="label block mb-1.5">Order note</span>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Optional: allergies, special requests"
            className="field h-10 text-[13.5px]"
          />
        </label>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-3.5 space-y-3">
        {empty ? (
          <div className="border border-dashed border-line rounded-[12px] py-10 px-4 text-center">
            <IconReceipt size={22} className="mx-auto text-faint" />
            <div className="mt-2 text-[13px] text-muted">No items yet.</div>
            <div className="text-[11.5px] text-faint mt-0.5">Tap the menu to start an order.</div>
          </div>
        ) : (
          lines.map((l, i) => (
            <div key={l.id} className="pb-3 border-b border-line last:border-0 last:pb-0">
              <div className="flex items-center gap-2">
                <div className="flex items-center h-8 rounded-[8px] border border-line bg-card overflow-hidden shrink-0">
                  <button
                    className="h-full px-2 text-muted hover:bg-ink/[0.06] hover:text-ink transition-colors"
                    onClick={() => setQty(i, l.qty - 1)}
                    aria-label="Decrease"
                  ><IconMinus size={13} /></button>
                  <span className="px-1 min-w-[24px] text-center font-mono text-[12.5px] font-semibold tabular-nums">{l.qty}</span>
                  <button
                    className="h-full px-2 text-muted hover:bg-ink/[0.06] hover:text-ink transition-colors"
                    onClick={() => setQty(i, l.qty + 1)}
                    aria-label="Increase"
                  ><IconPlus size={13} /></button>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13.5px] font-medium leading-snug truncate">{l.name}</div>
                  <div className="font-mono text-[10.5px] text-muted">{fmt(l.price)} each</div>
                </div>
                <div className="font-mono text-[13px] font-semibold tabular-nums shrink-0">
                  {fmt(l.price * l.qty)}
                </div>
                <button
                  className="text-faint hover:text-hot transition-colors shrink-0 p-0.5"
                  onClick={() => remove(i)}
                  aria-label="Remove"
                ><IconClose size={14} /></button>
              </div>
              <input
                value={l.notes || ''}
                onChange={(e) => setNote(i, e.target.value)}
                placeholder="Special instructions"
                className="field mt-2 h-8 text-[12px] px-2.5 rounded-[8px]"
              />
            </div>
          ))
        )}
      </div>

      <div className="px-4 py-3.5 border-t border-line bg-paper/60 space-y-2">
        <div className="flex justify-between text-[13px] text-muted">
          <span>Subtotal</span>
          <span className="font-mono text-ink">{fmt(subtotal)}</span>
        </div>
        <div className="tear pt-2 flex items-baseline justify-between">
          <span className="display text-[20px]">Total</span>
          <span className="font-mono text-[19px] font-bold tabular-nums">{fmt(total)}</span>
        </div>

        <div className="flex gap-2 pt-2">
          <button
            className="btn-ghost flex-1"
            onClick={clearAll}
            disabled={empty || busy}
          >Clear</button>
          {!confirming ? (
            <button
              className="btn-primary flex-1"
              disabled={!valid || busy}
              onClick={() => setConfirming(true)}
            >
              {busy ? 'Sending...' : `Send to kitchen (${lines.length || 0})`}
            </button>
          ) : (
            <button
              className="btn-accent flex-1"
              onClick={() => { setConfirming(false); onSubmit(); }}
              disabled={busy}
            >
              {busy ? 'Sending...' : 'Confirm send'}
            </button>
          )}
        </div>
      </div>
    </aside>
  );
}
