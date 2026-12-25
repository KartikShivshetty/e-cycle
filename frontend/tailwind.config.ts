import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './lib/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        eco: {
          bg: '#F7F8F4',
          surface: '#FFFFFF',
          text: '#1C2420',
          muted: '#737B75',
          primary: '#285B43',
          'primary-hover': '#1F4734',
          secondary: '#8DAA91',
          tint: '#EAF1E9',
          border: '#E4E8E2',
        },
      },
      fontFamily: {
        sans: [
          'Inter',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'Roboto',
          'sans-serif',
        ],
      },
      boxShadow: {
        subtle: '0 1px 3px 0 rgba(28, 36, 32, 0.04), 0 1px 2px -1px rgba(28, 36, 32, 0.02)',
        card: '0 4px 6px -1px rgba(28, 36, 32, 0.04), 0 2px 4px -2px rgba(28, 36, 32, 0.02)',
        float: '0 10px 15px -3px rgba(28, 36, 32, 0.06), 0 4px 6px -4px rgba(28, 36, 32, 0.03)',
      },
    },
  },
  plugins: [],
};

export default config;
