/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cyber: {
          bg: '#050814',
          card: '#0B1021',
          cardHover: '#121B34',
          sidebar: '#080C1B',
          border: 'rgba(255, 255, 255, 0.08)',
          navy: {
            950: '#03050B',
            900: '#050814',
            800: '#0B1021',
            700: '#121B34',
            600: '#1C294F'
          },
          purple: {
            DEFAULT: '#8B5CF6',
            hover: '#7C3AED',
            light: '#A78BFA',
            dark: '#5B21B6',
            glow: 'rgba(139, 92, 246, 0.35)'
          },
          neon: {
            blue: '#38BDF8',
            cyan: '#06B6D4',
            green: '#10B981',
            amber: '#F59E0B',
            red: '#F43F5E'
          }
        }
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace']
      }
    },
  },
  plugins: [],
}
