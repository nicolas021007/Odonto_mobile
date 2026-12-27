import type { Agendamento } from './agendamento';

export type Relatorio = {
  id: string;
  titulo: string;
  dataRelatorio: string;
  profissionalNome: string;
  resumo: string;
};

export type Paciente = {
  id: string;
  nome: string;
  cpf: string;
  telefone: string;
  email: string;
  dataNascimento: string;
  primeiraConsulta: boolean;
  preferenciaConforto: string | null;
  alergias: string | null;
  consultas: Agendamento[];
  relatorios: Relatorio[];
};

export type NovoPaciente = {
  nome: string;
  cpf: string;
  telefone: string;
  dataNascimento: string;
  primeiraConsulta: boolean;
  preferenciaConforto?: string;
  alergias?: string;
};
