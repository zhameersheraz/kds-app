// Lightweight modal. Renders a backdrop + centered card.
// Dismissable via Escape key or backdrop click (configurable).

import React, { useEffect } from 'react';

export default function Modal({ open, onClose, title, children, footer, dismissOnBackdrop = true, width = 'max-w-sm' }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="animate-fadein fixed inset-0 z-50 flex items-end justify-center p-3 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div
        className="absolute inset-0 bg-ink/55 backdrop-blur-[2px]"
        onClick={dismissOnBackdrop ? onClose : undefined}
      />
      <div className={'animate-slideup relative w-full rounded-[16px] border border-line bg-card p-5 text-ink shadow-[0_40px_70px_-30px_rgba(18,20,23,0.7)] sm:animate-fadein ' + width}>
        {title ? <h2 className="display text-[24px]">{title}</h2> : null}
        <div className="mt-2 text-[14px] leading-relaxed text-muted">{children}</div>
        {footer ? <div className="mt-6 flex items-center justify-end gap-2">{footer}</div> : null}
      </div>
    </div>
  );
}
