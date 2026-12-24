import { requisicao } from '../api/clienteHttp';
import type { Mensagem } from '../../types/mensagem';

export async function listarMensagens(): Promise<Mensagem[]> {
  return requisicao<Mensagem[]>('/mensagens');
}

export async function enviarMensagem(texto: string): Promise<Mensagem> {
  return requisicao<Mensagem>('/mensagens', {
    method: 'POST',
    body: JSON.stringify({ texto }),
  });
}
