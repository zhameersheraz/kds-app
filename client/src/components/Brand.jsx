// Brand mark + wordmark. The mark is an ink tile with an amber K; on dark
// surfaces it inverts to an amber tile with an ink K.

import React from 'react';
import { Link } from 'react-router-dom';

export function Mark({ size = 28, onDark = false, className = '' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" className={'shrink-0 ' + className} aria-hidden="true">
      <rect width="32" height="32" rx="8" fill={onDark ? 'rgb(var(--c-accent))' : 'rgb(var(--c-ink))'} />
      <path
        d="M10.2 8.5v15M21.4 8.5 12.6 16l8.8 7.5"
        fill="none"
        stroke={onDark ? 'rgb(var(--c-ink))' : 'rgb(var(--c-accent))'}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function Brand({ to = '/', sub = 'Kitchen Display', onDark = false, size = 28, className = '' }) {
  return (
    <Link to={to} className={'inline-flex items-center gap-2.5 shrink-0 ' + className} aria-label="KDS home">
      <Mark size={size} onDark={onDark} />
      <span className="leading-none">
        <span className="block font-display font-extrabold text-[17px] tracking-[-0.04em]">KDS</span>
        {sub ? (
          <span className={'block mt-[3px] font-mono text-[8px] uppercase tracking-[0.2em] ' + (onDark ? 'text-paper/50' : 'text-muted')}>
            {sub}
          </span>
        ) : null}
      </span>
    </Link>
  );
}
