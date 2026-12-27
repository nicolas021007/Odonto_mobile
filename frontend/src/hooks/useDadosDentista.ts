import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import * as dentistaService from '../services/dentista/dentistaService';
import {
  enviarMensagemDentista,
  listarMensagensDentista,
} from '../services/mensagem/mensagemService';
import type {
  EdicaoObservacoesClinicas,
  EdicaoPerfilProfissional,
  NovoAgendamentoDentista,
  NovoPacienteDentista,
  NovoRelatorioDentista,
  StatusAgendamentoDentista,
} from '../types/dentista';

export const CHAVES_DENTISTA = {
  resumo: ['dentista-resumo'] as const,
  agendamentos: ['dentista-agendamentos'] as const,
  pacientes: ['dentista-pacientes'] as const,
  relatorios: ['dentista-relatorios'] as const,
  perfil: ['dentista-perfil'] as const,
  chat: ['dentista-chat'] as const,
};

export function useResumoDentista() {
  return useQuery({ queryKey: CHAVES_DENTISTA.resumo, queryFn: dentistaService.obterResumoDentista });
}

export function useAgendamentosDentista(status?: StatusAgendamentoDentista | null) {
  return useQuery({
    queryKey: [...CHAVES_DENTISTA.agendamentos, status ?? 'TODAS'],
    queryFn: () => dentistaService.listarAgendamentosDentista(status),
  });
}

export function usePacientesDentista(busca: string) {
  return useQuery({
    queryKey: [...CHAVES_DENTISTA.pacientes, busca],
    queryFn: () => dentistaService.listarPacientesDentista(busca),
    placeholderData: (anterior) => anterior,
  });
}

export function useRelatoriosDentista() {
  return useQuery({
    queryKey: CHAVES_DENTISTA.relatorios,
    queryFn: dentistaService.listarRelatoriosDentista,
  });
}

export function usePerfilDentista() {
  return useQuery({ queryKey: CHAVES_DENTISTA.perfil, queryFn: dentistaService.obterPerfilDentista });
}

export function useCriarAgendamentoDentista() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: NovoAgendamentoDentista) => dentistaService.criarAgendamentoDentista(dados),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVES_DENTISTA.agendamentos });
      void queryClient.invalidateQueries({ queryKey: CHAVES_DENTISTA.resumo });
    },
  });
}

export function useCriarPacienteDentista() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: NovoPacienteDentista) => dentistaService.criarPacienteDentista(dados),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVES_DENTISTA.pacientes });
      void queryClient.invalidateQueries({ queryKey: CHAVES_DENTISTA.resumo });
    },
  });
}

export function useAtualizarObservacoesClinicas() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dados }: { id: string; dados: EdicaoObservacoesClinicas }) =>
      dentistaService.atualizarObservacoesClinicas(id, dados),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVES_DENTISTA.pacientes });
    },
  });
}

export function useCriarRelatorioDentista() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: NovoRelatorioDentista) => dentistaService.criarRelatorioDentista(dados),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: CHAVES_DENTISTA.relatorios });
    },
  });
}

export function useAtualizarPerfilDentista() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dados: EdicaoPerfilProfissional) => dentistaService.atualizarPerfilDentista(dados),
    onSuccess: (perfil) => {
      queryClient.setQueryData(CHAVES_DENTISTA.perfil, perfil);
    },
  });
}

export function useMensagensDentista(pacienteId?: string) {
  return useQuery({
    queryKey: [...CHAVES_DENTISTA.chat, pacienteId ?? 'nenhum'],
    queryFn: () => listarMensagensDentista(pacienteId!),
    enabled: Boolean(pacienteId),
  });
}

export function useEnviarMensagemDentista(pacienteId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (texto: string) => enviarMensagemDentista(pacienteId, texto),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [...CHAVES_DENTISTA.chat, pacienteId] });
    },
  });
}
