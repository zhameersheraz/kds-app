// Status pill. Colour carries the state: amber waiting, ink on the stove,
// green ready to run, muted served, red cancelled.

import React from 'react';
import { statusLabel } from '../lib/format';

const STYLES = {
  pending:   'border-accent/70 bg-accent/20 text-ink',
  preparing: 'border-ink bg-ink text-paper',
  ready:     'border-ok bg-ok text-white',
  served:    'border-line bg-transparent text-muted',
  cancelled: 'border-hot/50 bg-transparent text-hot line-through'
};

const DOTS = {
  pending:   'bg-accent',
  preparing: 'bg-accent',
  ready:     'bg-white',
  served:    'bg-faint',
  cancelled: 'bg-hot'
};

export default function StatusBadge({ status, className = '' }) {
  return (
    <span className={'chip ' + (STYLES[status] || STYLES.pending) + ' ' + className}>
      <i className={'h-1.5 w-1.5 rounded-full ' + (DOTS[status] || DOTS.pending)} aria-hidden />
      {statusLabel(status)}
    </span>
  );
}
