import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import App from './App';

vi.stubGlobal(
  'fetch',
  vi.fn().mockResolvedValue({ ok: false, status: 401, json: async () => ({}) }),
);

function renderizarApp() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('App', () => {
  it('exibe a escolha de perfil com a marca e carrega /me para emitir cookie CSRF', async () => {
    renderizarApp();

    expect(screen.getByRole('img', { name: 'Melo Odontologia' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Como você quer acessar?' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sou paciente/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sou dentista ou equipe/i })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Sou paciente/i }).parentElement?.className).toContain(
      'sm:grid-cols-2',
    );

    await vi.waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        '/api/autenticacao/me',
        expect.objectContaining({ credentials: 'include' }),
      );
    });
  });
});
