// O prefixo /api é removido pelo proxy (Vite em dev, Nginx no container) antes de chegar à API.
const BASE_URL = import.meta.env.VITE_API_URL ?? '/api';

export type ErroApi = {
  status: number;
  mensagem: string;
  campos?: Array<{ campo: string; mensagem: string }>;
};

function lerCookie(nome: string): string | null {
  const trecho = document.cookie.split('; ').find((item) => item.startsWith(`${nome}=`));
  return trecho ? decodeURIComponent(trecho.slice(nome.length + 1)) : null;
}

function metodoAlteraEstado(metodo: string): boolean {
  return !['GET', 'HEAD', 'OPTIONS'].includes(metodo.toUpperCase());
}

export async function requisicao<T>(caminho: string, init?: RequestInit): Promise<T> {
  const metodo = init?.method ?? 'GET';
  const headers = new Headers(init?.headers ?? {});
  if (!headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  headers.set('Accept', 'application/json');
  if (metodoAlteraEstado(metodo)) {
    const tokenCsrf = lerCookie('XSRF-TOKEN');
    if (tokenCsrf) headers.set('X-XSRF-TOKEN', tokenCsrf);
  }

  const resposta = await fetch(`${BASE_URL}${caminho}`, {
    credentials: 'include',
    ...init,
    headers,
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
