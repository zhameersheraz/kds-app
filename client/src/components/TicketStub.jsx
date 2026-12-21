// A small decorative ticket stub used on the dark auth panel and elsewhere
// a paper ticket on ink reads better than an illustration.

import React from 'react';

const BAR = {
  amber: 'bg-accent',
  green: 'bg-ok',
  ink:  'bg-ink'
};

export default function TicketStub({ table, items, time, tone = 'amber', className = '' }) {
  return (
    <div
      className={
        'overflow-hidden rounded-[12px] bg-card text-ink shadow-[0_22px_34px_-20px_rgba(0,0,0,0.65)] ' +
        className
      }
    >
      <div className="flex">
        <div className={'w-1.5 shrink-0 ' + (BAR[tone] || BAR.amber)} />
        <div className="min-w-0 flex-1 px-3 py-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-mono text-[22px] font-bold leading-none tracking-[-0.04em]">#{table}</span>
            <span className="font-mono text-[11px] font-semibold text-muted">{time}</span>
          </div>
          <div className="mt-2 whitespace-pre-line border-t border-dashed border-line pt-2 font-mono text-[10.5px] leading-relaxed text-ink/75">
            {items}
          </div>
        </div>
      </div>
    </div>
  );
}
