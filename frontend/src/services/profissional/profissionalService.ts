import { requisicao } from '../api/clienteHttp';
import type { Profissional } from '../../types/profissional';

export async function listarProfissionais(): Promise<Profissional[]> {
  return requisicao<Profissional[]>('/profissionais');
}
