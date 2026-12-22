import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        institucional: '#1B6B32',
        confirmacao: '#5EB546',
        fundo: '#F4F5F4',
        superficie: '#FFFFFF',
        tinta: '#1E2420',
        suave: '#EAF6EC',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        titulo: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        suave: '0 1px 2px rgba(30, 36, 32, 0.06), 0 4px 12px rgba(30, 36, 32, 0.04)',
      },
    },
  },
  plugins: [],
} satisfies Config;
