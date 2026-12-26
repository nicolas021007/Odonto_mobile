export type StatusAgendamentoDentista = 'PROXIMA' | 'CONCLUIDA' | 'CANCELADA';

export type AgendamentoDentista = {
  id: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  duracaoMinutos: number;
  status: StatusAgendamentoDentista;
  observacoes: string | null;
  pacienteId: string;
  pacienteNome: string;
  procedimentoId: string;
  procedimentoTitulo: string;
  procedimentoSelo: string | null;
  profissionalId: string;
  profissionalNomeExibicao: string;
  profissionalCro: string;
};

export type ResumoDentista = {
  atendimentosNoMes: number;
  totalPacientes: number;
  proximas: number;
  concluidas: number;
  proximosAtendimentos: AgendamentoDentista[];
};

export type PacienteDentista = {
  id: string;
  nome: string;
  telefone: string;
  email: string | null;
  dataNascimento: string;
  preferenciaConforto: string | null;
  alergias: string;
  observacoesClinicas: string | null;
};

export type RelatorioDentista = {
  id: string;
  titulo: string;
  dataRelatorio: string;
  resumo: string;
  pacienteId: string;
  pacienteNome: string;
  profissionalNomeExibicao: string;
};

export type PerfilProfissional = {
  profissionalId: string;
  nome: string;
  nomeExibicao: string;
  cro: string;
  especialidade: string;
  abordagem: string | null;
  clinicaId: string;
  clinicaNome: string;
  endereco: string;
  horarioFuncionamento: string;
  telefone: string;
  email: string;
  duracaoPadraoMinutos: number;
};

export type NovoAgendamentoDentista = {
  pacienteId: string;
  procedimentoId: string;
  data: string;
  horario: string;
  observacoes?: string;
};

export type NovoPacienteDentista = {
  nome: string;
  telefone: string;
  dataNascimento: string;
  alergias: string;
  observacoesClinicas?: string;
};

export type EdicaoObservacoesClinicas = {
  observacoes: string;
};

export type NovoRelatorioDentista = {
  pacienteId: string;
  titulo: string;
  resumo: string;
};

export type EdicaoPerfilProfissional = Omit<PerfilProfissional, 'profissionalId' | 'clinicaId'>;
