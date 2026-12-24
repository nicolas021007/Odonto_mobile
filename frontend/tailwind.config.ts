import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        institucional: '#1B6B32',
        institucionalEscuro: '#145226',
        confirmacao: '#5EB546',
        confirmacaoSuave: '#A6F092',
        fundo: '#F4F5F4',
        superficie: '#FFFFFF',
        tinta: '#1E2420',
        textoSuave: '#5A655E',
        suave: '#EAF6EC',
        borda: '#DCE3DE',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        titulo: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        suave: '0 1px 2px rgba(30, 36, 32, 0.06), 0 4px 12px rgba(30, 36, 32, 0.04)',
        cartao: '0 4px 18px -6px rgba(27, 107, 50, 0.07)',
        flutuante: '0 26px 64px -14px rgba(20, 34, 24, 0.36)',
        botaoPrimario: '0 6px 16px -4px rgba(27, 107, 50, 0.28)',
        botaoDestaque: '0 6px 16px -4px rgba(94, 181, 70, 0.35)',
      },
    },
  },
  plugins: [],
} satisfies Config;
