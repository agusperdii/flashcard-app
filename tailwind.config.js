import daisyui from 'daisyui';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Montserrat', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'sans-serif'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'Times', 'serif'],
        mono: ['ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      {
        minimal: {
          primary: '#1E293B',
          'primary-content': '#FFFFFF',
          secondary: '#475569',
          'secondary-content': '#FFFFFF',
          accent: '#1E293B',
          'accent-content': '#FFFFFF',
          neutral: '#0F172A',
          'neutral-content': '#FFFFFF',
          'base-100': '#FFFFFF',
          'base-200': '#F8FAFC',
          'base-300': '#F1F5F9',
          'base-content': '#0F172A',
          info: '#475569',
          success: '#15803D',
          warning: '#B45309',
          error: '#B91C1C',
          '--rounded-box': '0.75rem',
          '--rounded-btn': '0.5rem',
          '--rounded-badge': '0.375rem',
          '--animation-btn': '0s',
          '--animation-input': '0s',
          '--btn-focus-scale': '1',
        },
      },
    ],
    darkTheme: false,
    logs: false,
  },
};
