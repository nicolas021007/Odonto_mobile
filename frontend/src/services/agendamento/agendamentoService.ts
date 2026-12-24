import { requisicao } from '../api/clienteHttp';
import type { Agendamento, NovoAgendamento } from '../../types/agendamento';

export async function listarAgendamentos(): Promise<Agendamento[]> {
  return requisicao<Agendamento[]>('/agendamentos');
}

export async function criarAgendamento(dados: NovoAgendamento): Promise<Agendamento> {
  return requisicao<Agendamento>('/agendamentos', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}
