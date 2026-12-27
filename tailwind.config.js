/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        bgDeep: '#0f0f10',
        bgStage: '#111113',
        bgPage: '#141415',
        bgCard: '#19191b',
        bgRaised: '#232325',
        ink: '#ededed',
        inkSoft: '#a1a1a6',
        inkDim: '#85858b',
        accent: '#38bdf8',
        pos: '#4cc38a',
        neg: '#e5484d',
        amberTone: '#d99b26',
        hairline: 'rgba(237, 237, 237, 0.08)',
        hairlineStrong: 'rgba(237, 237, 237, 0.14)',
      },
      fontFamily: {
        sans: ['"IBM Plex Sans"', 'system-ui', '-apple-system', 'Segoe UI', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'Consolas', 'monospace'],
      },
      maxWidth: {
        content: '1180px',
      },
    },
  },
  plugins: [],
};
