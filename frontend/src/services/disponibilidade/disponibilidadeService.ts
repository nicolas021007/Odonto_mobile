import { requisicao } from '../api/clienteHttp';
import type { Disponibilidade } from '../../types/disponibilidade';

export async function consultarDisponibilidade(
  data: string,
  procedimentoId: string,
  profissionalId: string,
): Promise<Disponibilidade> {
  const parametros = new URLSearchParams({
    data,
    procedimentoId,
    profissionalId,
  });
  return requisicao<Disponibilidade>(`/disponibilidade?${parametros.toString()}`);
}
