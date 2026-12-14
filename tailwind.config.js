export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#edf6f2',
          100: '#dbece5',
          200: '#b8d7c9',
          500: '#2c7464',
          600: '#206452',
          700: '#174e41',
          800: '#153e35',
          900: '#12372f',
        },
        ink: '#203c35',
        muted: '#5b6c65',
        canvas: '#f5f8f7',
        line: '#dce5e0',
        caution: { DEFAULT: '#865119', light: '#fff7e8', line: '#e9d3a6' },
        danger: { DEFAULT: '#a43832', light: '#fff2f0', line: '#edc8c4' },
      },
      fontFamily: {
        sans: [
          'Inter',
          'Segoe UI',
          'Roboto',
          'Helvetica Neue',
          'Arial',
          'Nirmala UI',
          'Noto Sans Bengali',
          'Noto Sans Devanagari',
          'sans-serif',
        ],
      },
      fontSize: { tiny: ['0.8125rem', '1.5'], body: ['1.0625rem', '1.7'] },
      borderRadius: { control: '0.625rem', card: '1.25rem', panel: '1.75rem' },
      boxShadow: {
        soft: '0 8px 32px -12px rgb(18 55 47 / 12%)',
        raised: '0 24px 60px -16px rgb(18 55 47 / 18%)',
      },
      maxWidth: { app: '100%', flow: '100%' },
    },
  },
  plugins: [],
}
