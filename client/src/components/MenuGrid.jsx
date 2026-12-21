// Menu grid for the POS. Categories on top, item cards under with photo.

import React, { useMemo, useState } from 'react';
import { fmt } from '../lib/currency';
import ProductImage from './ProductImage';
import { IconPlus } from './icons';

export default function MenuGrid({ items, onAdd }) {
  const categories = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const it of items) {
      if (!seen.has(it.category)) { seen.add(it.category); out.push(it.category); }
    }
    return out;
  }, [items]);

  const [active, setActive] = useState('');

  // `useState(categories[0] || '')` froze the initializer on the first render,
  // and the menu is fetched in an effect, so on that first render `categories`
  // was still []. `active` stayed '' forever and the POS opened to a completely
  // empty menu saying "No items in this category." Derive the fallback at
  // render time instead of latching it into state.
  const current = active && categories.includes(active) ? active : (categories[0] || '');

  const visible = useMemo(
    () => items.filter((i) => i.category === current && i.available),
    [items, current]
  );

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex gap-5 border-b border-line mb-4 overflow-x-auto -mx-1 px-1 shrink-0">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={
              'pb-2.5 -mb-px border-b-2 whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ' +
              (c === current
                ? 'border-accent text-ink'
                : 'border-transparent text-muted hover:text-ink')
            }
          >
            {c}
          </button>
        ))}
      </div>

      <div className="flex-1 min-h-0 grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto content-start pr-1 -mr-1">
        {visible.map((it) => (
          <button
            key={it.id}
            onClick={() => onAdd(it)}
            className="group card flex flex-col text-left p-2.5 transition-[border-color,box-shadow,transform] duration-150 hover:border-ink hover:shadow-[0_14px_24px_-20px_rgba(18,20,23,0.5)] active:translate-y-px"
          >
            <div className="aspect-[4/3] mb-2.5 rounded-[10px] overflow-hidden bg-paper">
              <ProductImage
                image={it.image}
                name={it.name}
                className="w-full h-full transition-transform duration-300 group-hover:scale-[1.03]"
              />
            </div>
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[13.5px] font-semibold leading-snug">{it.name}</div>
                {it.description ? (
                  <div className="text-[11.5px] text-muted leading-snug line-clamp-2 mt-0.5">{it.description}</div>
                ) : null}
              </div>
              <span
                className="mt-0.5 h-6 w-6 shrink-0 rounded-full border border-line grid place-items-center text-muted transition-colors group-hover:bg-ink group-hover:border-ink group-hover:text-paper"
                aria-hidden
              >
                <IconPlus size={12} />
              </span>
            </div>
            <div className="mt-auto pt-2 font-mono text-[13px] font-semibold tabular-nums">{fmt(it.price)}</div>
          </button>
        ))}
        {visible.length === 0 ? (
          <div className="col-span-full border border-dashed border-line rounded-[12px] text-center text-[13px] text-muted py-12">
            No items in this category.
          </div>
        ) : null}
      </div>
    </div>
  );
}
