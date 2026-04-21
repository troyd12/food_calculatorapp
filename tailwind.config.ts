import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['var(--font-fraunces)', 'ui-serif', 'Georgia', 'serif'],
        sans: ['var(--font-manrope)', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        cream: {
          50: '#FDFBF7',
          100: '#FAF7F2',
          200: '#F3EEE5',
          300: '#E7E0D0',
        },
        ink: {
          DEFAULT: '#1C1917',
          muted: '#57534E',
          faint: '#A8A29E',
          line: '#E7E5E4',
        },
        clay: {
          DEFAULT: '#B8502A',
          dark: '#9A4220',
          light: '#EDCBB9',
          tint: '#FAF0E8',
        },
        sage: {
          DEFAULT: '#4A7C59',
          light: '#D4E4D8',
          tint: '#EEF4EF',
        },
        honey: {
          DEFAULT: '#B88A2A',
          light: '#F2E3BC',
          tint: '#FAF4E0',
        },
        berry: {
          DEFAULT: '#9B4D5B',
          light: '#ECD4D8',
          tint: '#F7EDEE',
        },
      },
      letterSpacing: {
        eyebrow: '0.14em',
      },
      boxShadow: {
        card: '0 1px 0 rgba(28, 25, 23, 0.04), 0 1px 2px rgba(28, 25, 23, 0.04)',
        hover: '0 1px 0 rgba(28, 25, 23, 0.06), 0 4px 10px rgba(28, 25, 23, 0.06)',
      },
      keyframes: {
        'slide-up': {
          '0%': { opacity: '0', transform: 'translateY(4px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
      },
      animation: {
        'slide-up': 'slide-up 260ms ease-out both',
        'fade-in': 'fade-in 320ms ease-out both',
      },
    },
  },
  plugins: [],
};

export default config;
