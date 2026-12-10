/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './404.html',
    './*/index.html',
    './src/**/*.{ts,tsx}',
    './src/partials/**/*.html'
  ],
  theme: {
    extend: {
      colors: {
        canvas: 'rgb(var(--canvas) / <alpha-value>)',
        elevated: 'rgb(var(--elevated) / <alpha-value>)',
        raised: 'rgb(var(--raised) / <alpha-value>)',
        ink: 'rgb(var(--ink) / <alpha-value>)',
        body: 'rgb(var(--body) / <alpha-value>)',
        mute: 'rgb(var(--mute) / <alpha-value>)',
        faint: 'rgb(var(--faint) / <alpha-value>)',
        hairline: 'rgb(var(--hairline) / <alpha-value>)',
        'hairline-soft': 'rgb(var(--hairline-soft) / <alpha-value>)',
        accent: 'rgb(var(--accent) / <alpha-value>)',
        'accent-ink': 'rgb(var(--accent-ink) / <alpha-value>)',
        'accent-soft': 'rgb(var(--accent-soft) / <alpha-value>)'
      },
      fontFamily: {
        sans: ['Geist', 'Inter', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"Geist Mono"', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
        display: ['"Archivo Black"', '"Arial Black"', 'system-ui', 'sans-serif'],
        editorial: ['"Playfair Display"', 'Georgia', 'serif']
      },
      borderRadius: {
        field: '6px',
        card: '12px',
        panel: '16px',
        pill: '100px'
      },
      boxShadow: {
        whisper: '0 1px 1px rgba(0,0,0,0.04)',
        float: '0 1px 1px rgba(0,0,0,0.03), 0 8px 24px -8px rgba(0,0,0,0.10)',
        'float-dark': '0 1px 1px rgba(0,0,0,0.3), 0 8px 24px -8px rgba(0,0,0,0.7)'
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' }
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateY(12px) scale(0.98)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' }
        },
        'soft-pulse': {
          '0%, 100%': { opacity: '0.55' },
          '50%': { opacity: '1' }
        }
      },
      animation: {
        'fade-in': 'fade-in 220ms ease-out both',
        'toast-in': 'toast-in 240ms cubic-bezier(0.16, 1, 0.3, 1) both',
        'soft-pulse': 'soft-pulse 2.4s ease-in-out infinite'
      }
    }
  },
  plugins: []
};
