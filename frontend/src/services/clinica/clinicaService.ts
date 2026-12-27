import { requisicao } from '../api/clienteHttp';
import type { Clinica } from '../../types/clinica';

export async function obterClinica(): Promise<Clinica> {
  return requisicao<Clinica>('/clinica');
}
