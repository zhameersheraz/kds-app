/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Theme-aware via CSS variables (defined in index.css).
        // Using rgb() so Tailwind opacity modifiers work (bg-ink/40 etc.)
        ink:          'rgb(var(--c-ink)      / <alpha-value>)',
        'ink-soft':   'rgb(var(--c-ink-soft) / <alpha-value>)',
        paper:        'rgb(var(--c-paper)    / <alpha-value>)',
        card:         'rgb(var(--c-card)     / <alpha-value>)',
        accent:       'rgb(var(--c-accent)   / <alpha-value>)',
        'accent-ink': 'rgb(var(--c-accent-ink) / <alpha-value>)',
        line:         'rgb(var(--c-line)     / <alpha-value>)',
        muted:        'rgb(var(--c-muted)    / <alpha-value>)',
        faint:        'rgb(var(--c-faint)    / <alpha-value>)',
        ok:           'rgb(var(--c-ok)       / <alpha-value>)',
        hot:          'rgb(var(--c-hot)      / <alpha-value>)'
      },
      fontFamily: {
        display: ['Archivo', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        sans:    ['Archivo', 'ui-sans-serif', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Consolas', 'monospace']
      },
      borderRadius: {
        DEFAULT: '10px',
        sm:      '6px',
        md:      '10px',
        lg:      '14px',
        xl:      '18px',
        '2xl':   '22px'
      },
      keyframes: {
        'fade-in': {
          '0%':   { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'ready-glow': {
          '0%, 100%': { boxShadow: '0 0 0 0 rgb(var(--c-ok) / 0)' },
          '50%':      { boxShadow: '0 0 0 5px rgb(var(--c-ok) / 0.24)' }
        },
        'blink': {
          '0%, 100%': { opacity: '1' },
          '50%':      { opacity: '0.25' }
        }
      },
      animation: {
        'fade-in':    'fade-in 0.22s ease-out',
        'ready-glow': 'ready-glow 1.6s ease-in-out infinite',
        'blink':      'blink 1.8s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
