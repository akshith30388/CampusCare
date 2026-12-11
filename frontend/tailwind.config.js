/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        ink: {
          DEFAULT: '#0F172A',
          soft: '#334155',
          mute: '#64748B',
        },
        paper: {
          DEFAULT: '#F8FAFC',
          subtle: '#F1F5F9',
          line: '#E2E8F0',
        },
        brand: {
          DEFAULT: '#1E3A8A',
          dark: '#172554',
          light: '#2563EB',
          tint: '#EFF6FF',
        },
        route: {
          DEFAULT: '#0F766E',
          dark: '#115E59',
          tint: '#F0FDFA',
        },
        signal: {
          DEFAULT: '#B45309',
          tint: '#FFFBEB',
        },
        breach: {
          DEFAULT: '#DC2626',
          tint: '#FEF2F2',
        },
        restricted: {
          DEFAULT: '#6D28D9',
          tint: '#F5F3FF',
        },
      },
      boxShadow: {
        card: '0 1px 3px 0 rgba(15, 23, 42, 0.05), 0 1px 2px -1px rgba(15, 23, 42, 0.04)',
        elevated: '0 10px 25px -5px rgba(15, 23, 42, 0.08), 0 8px 10px -6px rgba(15, 23, 42, 0.04)',
      },
    },
  },
  plugins: [],
}
