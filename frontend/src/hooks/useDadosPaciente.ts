import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { obterClinica } from '../services/clinica/clinicaService';
import { consultarDisponibilidade } from '../services/disponibilidade/disponibilidadeService';
import { criarAgendamento, listarAgendamentos } from '../services/agendamento/agendamentoService';
import {
  enviarMensagem,
  listarContatosChat,
  listarMensagens,
} from '../services/mensagem/mensagemService';
import {
  atualizarPreferenciaConforto,
  cadastrarPaciente,
  obterPaciente,
} from '../services/paciente/pacienteService';
import { listarProcedimentos } from '../services/procedimento/procedimentoService';
import { listarProfissionais } from '../services/profissional/profissionalService';
import type { NovoAgendamento } from '../types/agendamento';
import type { NovoPaciente } from '../types/paciente';

export const CHAVES = {
  procedimentos: ['procedimentos'] as const,
  profissionais: ['profissionais'] as const,
  clinica: ['clinica'] as const,
  paciente: ['paciente-me'] as const,
  agendamentos: ['agendamentos'] as const,
  mensagens: ['mensagens'] as const,
  contatosChat: ['contatos-chat'] as const,
  disponibilidade: ['disponibilidade'] as const,
};

export function useProcedimentos() {
  return useQuery({ queryKey: CHAVES.procedimentos, queryFn: listarProcedimentos });
}

export function useProfissionais() {
  return useQuery({ queryKey: CHAVES.profissionais, queryFn: listarProfissionais });
}

export function useClinica() {
  return useQuery({ queryKey: CHAVES.clinica, queryFn: obterClinica });
}

export function usePaciente() {
  return useQuery({
    queryKey: CHAVES.paciente,
    queryFn: obterPaciente,
    retry: false,
  });
}

export function useAgendamentos() {
  return useQuery({ queryKey: CHAVES.agendamentos, queryFn: listarAgendamentos });
}

export function useMensagens(profissionalId?: string) {
  return useQuery({
    queryKey: [...CHAVES.mensagens, profissionalId ?? 'todos'],
    queryFn: () => listarMensagens(profissionalId),
  });
}

export function useContatosChat() {
  return useQuery({ queryKey: CHAVES.contatosChat, queryFn: listarContatosChat });
}

export function useDisponibilidade(
  data: string | null,
  procedimentoId: string | null,
  profissionalId: string | null,
) {
  return useQuery({
    queryKey: [...CHAVES.disponibilidade, data, procedimentoId, profissionalId],
    queryFn: () => consultarDisponibilidade(data!, procedimentoId!, profissionalId!),
    enabled: Boolean(data && procedimentoId && profissionalId),
    retry: false,
  });
}

export function useCriarAgendamento() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: NovoAgendamento) => criarAgendamento(dados),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVES.agendamentos });
      void queryClient.invalidateQueries({ queryKey: CHAVES.paciente });
      void queryClient.invalidateQueries({ queryKey: CHAVES.disponibilidade });
    },
  });
}

export function useEnviarMensagem(profissionalId?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (texto: string) => enviarMensagem(texto, profissionalId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVES.mensagens });
    },
  });
}

export function useCadastrarPaciente() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: NovoPaciente) => cadastrarPaciente(dados),
    onSuccess: (paciente) => {
      queryClient.setQueryData(CHAVES.paciente, paciente);
      void queryClient.invalidateQueries({ queryKey: CHAVES.paciente });
    },
  });
}

export function useAtualizarPreferencia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (preferencia: string) => atualizarPreferenciaConforto(preferencia),
    onSuccess: (paciente) => {
      queryClient.setQueryData(CHAVES.paciente, paciente);
    },
  });
}
