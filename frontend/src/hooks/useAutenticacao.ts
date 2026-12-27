import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  entrar,
  obterMe,
  sair,
  cadastrar,
  cadastrarDentista,
} from '../services/autenticacao/autenticacaoService';
import type {
  CadastroDentistaFormulario,
  CadastroFormulario,
  EntradaFormulario,
} from '../schemas/autenticacao/autenticacaoSchema';

export const CHAVE_USUARIO = ['usuario-atual'] as const;

/** Carrega /api/autenticacao/me ao abrir o app (garante cookie XSRF-TOKEN antes do primeiro POST). */
export function useAutenticacao() {
  const queryClient = useQueryClient();

  const usuarioQuery = useQuery({
    queryKey: CHAVE_USUARIO,
    queryFn: obterMe,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const entradaMutation = useMutation({
    mutationFn: entrar,
    onSuccess: (usuario) => queryClient.setQueryData(CHAVE_USUARIO, usuario),
  });

  const cadastroMutation = useMutation({
    mutationFn: cadastrar,
    onSuccess: (usuario) => queryClient.setQueryData(CHAVE_USUARIO, usuario),
  });

  const cadastroDentistaMutation = useMutation({
    mutationFn: cadastrarDentista,
    onSuccess: (usuario) => queryClient.setQueryData(CHAVE_USUARIO, usuario),
  });

  const saidaMutation = useMutation({
    mutationFn: sair,
    onSuccess: () => {
      queryClient.setQueryData(CHAVE_USUARIO, null);
      void queryClient.invalidateQueries({ queryKey: CHAVE_USUARIO });
    },
  });

  return {
    usuario: usuarioQuery.data ?? null,
    carregando: usuarioQuery.isLoading,
    erro: usuarioQuery.error,
    entrar: entradaMutation,
    cadastrar: cadastroMutation,
    cadastrarDentista: cadastroDentistaMutation,
    sair: saidaMutation,
  };
}

export type DadosEntrada = EntradaFormulario;
export type DadosCadastro = CadastroFormulario;
export type DadosCadastroDentista = CadastroDentistaFormulario;
