import { requisicao } from '../api/clienteHttp';
import type { NovoPaciente, Paciente } from '../../types/paciente';

export async function obterPaciente(): Promise<Paciente> {
  return requisicao<Paciente>('/pacientes/me');
}

export async function cadastrarPaciente(dados: NovoPaciente): Promise<Paciente> {
  return requisicao<Paciente>('/pacientes/me', {
    method: 'POST',
    body: JSON.stringify(dados),
  });
}

export async function atualizarPreferenciaConforto(preferencia: string): Promise<Paciente> {
  return requisicao<Paciente>('/pacientes/me/preferencia-conforto', {
    method: 'PUT',
    body: JSON.stringify({ preferencia }),
  });
}
