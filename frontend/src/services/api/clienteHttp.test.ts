import { beforeEach, describe, expect, it, vi } from 'vitest';
import { requisicao } from './clienteHttp';

describe('clienteHttp', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    document.cookie = 'XSRF-TOKEN=; path=/; max-age=0';
  });

  it('envia cookie de sessão e header X-XSRF-TOKEN em POST', async () => {
    document.cookie = 'XSRF-TOKEN=token-csrf-de-teste; path=/';
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ id: '1', email: 'a@b.com', perfil: 'PACIENTE' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    await requisicao('/autenticacao/entrar', {
      method: 'POST',
      body: JSON.stringify({ email: 'a@b.com', senha: 'senha1234' }),
    });

    expect(fetchMock).toHaveBeenCalledWith('/api/autenticacao/entrar', expect.objectContaining({
      credentials: 'include',
      headers: expect.any(Headers),
    }));
    const init = fetchMock.mock.calls[0][1];
    expect(init.headers.get('X-XSRF-TOKEN')).toBe('token-csrf-de-teste');
  });

  it('lança erro padronizado sem detalhes internos quando a API retorna 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({ status: 401, mensagem: 'E-mail ou senha inválidos.' }),
    }));

    await expect(requisicao('/autenticacao/me')).rejects.toMatchObject({
      status: 401,
      mensagem: 'E-mail ou senha inválidos.',
    });
  });
});
