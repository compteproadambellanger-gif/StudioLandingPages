/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
        inter: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'sans-serif'],
      },
      colors: {
        'editor-bg': '#0F0F0F',
        'editor-panel': '#1A1A1A',
        'editor-border': '#2A2A2A',
        'editor-hover': '#252525',
        accent: {
          50:  '#eef2ff',
          100: '#e0e7ff',
          200: '#c7d2fe',
          300: '#a5b4fc',
          400: '#818cf8',
          500: '#6366F1',
          600: '#4f46e5',
          700: '#4338ca',
          800: '#3730a3',
          900: '#312e81',
          950: '#1e1b4b',
          DEFAULT: '#6366F1',
        },
      },
      borderRadius: {
        card: '12px',
      },
      transitionDuration: {
        fast: '150ms',
        panel: '300ms',
      },
    },
  },
  plugins: [],
}
