// O prefixo /api é removido pelo proxy (Vite em dev, Nginx no container) antes de chegar à API.
const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export type ErroApi = {
  status: number;
  mensagem: string;
  campos?: Array<{ campo: string; mensagem: string }>;
};

export async function requisicao<T>(caminho: string, init?: RequestInit): Promise<T> {
  const resposta = await fetch(`${BASE_URL}${caminho}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!resposta.ok) {
    let mensagem = 'Erro ao comunicar com o servidor.';
    let campos: ErroApi['campos'];
    try {
      const corpo = (await resposta.json()) as { mensagem?: string; campos?: ErroApi['campos'] };
      if (corpo?.mensagem) mensagem = corpo.mensagem;
      campos = corpo?.campos;
    } catch {
      // mantém mensagem padrão
    }
    const erro: ErroApi = { status: resposta.status, mensagem, campos };
    throw erro;
  }

  if (resposta.status === 204) {
    return undefined as T;
  }

  return (await resposta.json()) as T;
}
