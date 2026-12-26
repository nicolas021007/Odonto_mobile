import { requisicao } from '../api/clienteHttp';
import type {
  AgendamentoDentista,
  EdicaoObservacoesClinicas,
  EdicaoPerfilProfissional,
  NovoAgendamentoDentista,
  NovoPacienteDentista,
  NovoRelatorioDentista,
  PacienteDentista,
  PerfilProfissional,
  RelatorioDentista,
  ResumoDentista,
  StatusAgendamentoDentista,
} from '../../types/dentista';

function comParametro(nome: string, valor?: string | null): string {
  if (!valor || !valor.trim()) return '';
  return `?${new URLSearchParams({ [nome]: valor.trim() }).toString()}`;
}

export async function obterResumoDentista(): Promise<ResumoDentista> {
  return requisicao<ResumoDentista>('/dentista/resumo');
}

export async function listarAgendamentosDentista(
  status?: StatusAgendamentoDentista | null,
): Promise<AgendamentoDentista[]> {
  return requisicao<AgendamentoDentista[]>(`/dentista/agendamentos${comParametro('status', status)}`);
}

export async function criarAgendamentoDentista(
  dados: NovoAgendamentoDentista,
): Promise<AgendamentoDentista> {
  return requisicao<AgendamentoDentista>('/dentista/agendamentos', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function listarPacientesDentista(busca?: string): Promise<PacienteDentista[]> {
  return requisicao<PacienteDentista[]>(`/dentista/pacientes${comParametro('busca', busca)}`);
}

export async function criarPacienteDentista(
  dados: NovoPacienteDentista,
): Promise<PacienteDentista> {
  return requisicao<PacienteDentista>('/dentista/pacientes', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function atualizarObservacoesClinicas(
  id: string,
  dados: EdicaoObservacoesClinicas,
): Promise<PacienteDentista> {
  return requisicao<PacienteDentista>(`/dentista/pacientes/${id}/observacoes-clinicas`, {
    method: 'PUT',
    body: JSON.stringify(dados),
  });
}

export async function listarRelatoriosDentista(): Promise<RelatorioDentista[]> {
  return requisicao<RelatorioDentista[]>('/dentista/relatorios');
}

export async function criarRelatorioDentista(
  dados: NovoRelatorioDentista,
): Promise<RelatorioDentista> {
  return requisicao<RelatorioDentista>('/dentista/relatorios', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function obterPerfilDentista(): Promise<PerfilProfissional> {
  return requisicao<PerfilProfissional>('/dentista/me');
}

export async function atualizarPerfilDentista(
  dados: EdicaoPerfilProfissional,
): Promise<PerfilProfissional> {
  return requisicao<PerfilProfissional>('/dentista/me', {
    method: 'PUT',
    body: JSON.stringify(dados),
  });
}
