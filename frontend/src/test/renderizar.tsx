import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { ToastProvider } from '../components/ui/Toast';

type UsuarioStub = { id: string; email: string; perfil: 'PACIENTE' | 'DENTISTA' };

export const USUARIO_PACIENTE: UsuarioStub = {
  id: '44444444-1111-1111-1111-111111111111',
  email: 'lucas@exemplo.com',
  perfil: 'PACIENTE',
};

export const USUARIO_DENTISTA: UsuarioStub = {
  id: '44444444-2222-2222-2222-222222222222',
  email: 'dentista@demo.meloodontologia.com',
  perfil: 'DENTISTA',
};

export function stubAutenticacao(usuario: UsuarioStub | null = USUARIO_PACIENTE) {
  vi.stubGlobal(
    'fetch',
    vi.fn().mockImplementation(async (url: string) => {
      if (url === '/api/autenticacao/me') {
        return {
          ok: Boolean(usuario),
          status: usuario ? 200 : 401,
          json: async () => usuario ?? {},
        };
      }
      return { ok: false, status: 404, json: async () => ({}) };
    }),
  );
}

export function renderizarComProviders(
  ui: ReactElement,
  rotaInicial = '/paciente',
  estado?: unknown,
) {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[{ pathname: rotaInicial, state: estado }]}>
        <ToastProvider>{ui}</ToastProvider>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}
