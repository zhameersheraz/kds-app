// Product photo component.
// Renders a real food photo from the URL stored in the menu item.
// On any error (offline, blocked CDN, broken URL) falls back to a clean
// labelled placeholder so the UI never breaks.

import React, { useState } from 'react';

export default function ProductImage({ image, name, className = '' }) {
  const [errored, setErrored] = useState(false);
  const isUrl = typeof image === 'string' && /^https?:\/\//i.test(image);

  if (!isUrl || errored) {
    return <Placeholder name={name} className={className} />;
  }

  return (
    <div className={'relative overflow-hidden ' + className}>
      <img
        src={image}
        alt={name}
        loading="lazy"
        decoding="async"
        onError={() => setErrored(true)}
        className="w-full h-full object-cover"
        style={{ display: 'block' }}
      />
    </div>
  );
}

function Placeholder({ name, className = '' }) {
  // Generate a stable color from the name so the placeholder is consistent.
  const hue = hashHue(name || 'x');
  const bg = `hsl(${hue}, 24%, 88%)`;
  return (
    <div
      className={'w-full h-full grid place-items-center ' + className}
      style={{ background: bg }}
    >
      <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.18em] leading-relaxed text-ink/55 text-center px-2">
        {name}
      </span>
    </div>
  );
}

function hashHue(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h) % 360;
}
