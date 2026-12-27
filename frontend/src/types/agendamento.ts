export type StatusAgendamento = 'PROXIMA' | 'CONCLUIDA' | 'CANCELADA';

export type Agendamento = {
  id: string;
  dataHoraInicio: string;
  dataHoraFim: string;
  duracaoMinutos: number;
  status: StatusAgendamento;
  observacoes: string | null;
  procedimentoTitulo: string;
  procedimentoSelo: string;
  profissionalNomeExibicao: string;
  profissionalCro: string;
};

export type NovoAgendamento = {
  procedimentoId: string;
  profissionalId: string;
  data: string;
  horario: string;
  observacoes?: string;
};
