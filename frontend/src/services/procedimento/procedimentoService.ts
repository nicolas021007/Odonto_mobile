import { requisicao } from '../api/clienteHttp';
import type { Procedimento } from '../../types/procedimento';

export async function listarProcedimentos(): Promise<Procedimento[]> {
  return requisicao<Procedimento[]>('/procedimentos');
}
