import { requisicao } from '../api/clienteHttp';
import type { ContatoChat, Mensagem } from '../../types/mensagem';

function queryProfissional(profissionalId?: string): string {
  return profissionalId ? `?profissionalId=${encodeURIComponent(profissionalId)}` : '';
}

export async function listarMensagens(profissionalId?: string): Promise<Mensagem[]> {
  return requisicao<Mensagem[]>(`/mensagens${queryProfissional(profissionalId)}`);
}

export async function listarContatosChat(): Promise<ContatoChat[]> {
  return requisicao<ContatoChat[]>('/mensagens/contatos');
}

export async function enviarMensagem(texto: string, profissionalId?: string): Promise<Mensagem> {
  return requisicao<Mensagem>('/mensagens', {
    method: 'POST',
    body: JSON.stringify({ texto, profissionalId: profissionalId ?? null }),
  });
}

export async function listarMensagensDentista(pacienteId: string): Promise<Mensagem[]> {
  return requisicao<Mensagem[]>(`/dentista/chat/pacientes/${encodeURIComponent(pacienteId)}/mensagens`);
}

export async function enviarMensagemDentista(pacienteId: string, texto: string): Promise<Mensagem> {
  return requisicao<Mensagem>(`/dentista/chat/pacientes/${encodeURIComponent(pacienteId)}/mensagens`, {
    method: 'POST',
    body: JSON.stringify({ texto }),
  });
}
