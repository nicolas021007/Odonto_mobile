export type HorarioDisponivel = {
  horario: string;
  disponivel: boolean;
  motivoIndisponibilidade: string | null;
};

export type TurnoDisponibilidade = {
  periodo: string;
  horarios: HorarioDisponivel[];
};

export type Disponibilidade = {
  data: string;
  fechado: boolean;
  motivoFechamento: string | null;
  turnos: TurnoDisponibilidade[];
};
