import { requisicao } from '../api/clienteHttp';
import type {
  CadastroDentistaFormulario,
  CadastroFormulario,
  EntradaFormulario,
} from '../../schemas/autenticacao/autenticacaoSchema';
import type { UsuarioAutenticado } from '../../types/usuario';

export async function entrar(dados: EntradaFormulario): Promise<UsuarioAutenticado> {
  return requisicao<UsuarioAutenticado>('/autenticacao/entrar', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function cadastrar(dados: CadastroFormulario): Promise<UsuarioAutenticado> {
  return requisicao<UsuarioAutenticado>('/autenticacao/cadastro', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function cadastrarDentista(
  dados: CadastroDentistaFormulario,
): Promise<UsuarioAutenticado> {
  return requisicao<UsuarioAutenticado>('/autenticacao/cadastro-dentista', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function sair(): Promise<void> {
  await requisicao<void>('/autenticacao/sair', { method: 'POST' });
}

/** Também garante que o cookie XSRF-TOKEN seja emitido antes do primeiro POST. */
export async function obterMe(): Promise<UsuarioAutenticado> {
  return requisicao<UsuarioAutenticado>('/autenticacao/me');
}
