import type { StatusAgendamento } from '../types/agendamento';

export const FUSO_MACEIO = 'America/Maceio';

const NOMES_MESES = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export type MesCalendario = {
  ano: number;
  mes: number;
  rotulo: string;
  codigo: string;
  primeiroDiaSemana: number;
  quantidadeDias: number;
};

/** Data de hoje no fuso da clínica (America/Maceio), no formato ISO YYYY-MM-DD. */
export function hojeEmMaceio(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: FUSO_MACEIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Formata uma LocalDate (YYYY-MM-DD) sem conversão de fuso. */
export function formatarDataLocal(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split('-');
  if (!ano || !mes || !dia) return dataIso;
  return `${dia}/${mes}/${ano}`;
}

/** Formata um OffsetDateTime da API no fuso de Maceio. */
export function formatarDataHora(dataHoraIso: string): string {
  const data = new Date(dataHoraIso);
  if (Number.isNaN(data.getTime())) return dataHoraIso;
  const dia = new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO_MACEIO,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(data);
  return `${dia} às ${formatarHora(dataHoraIso)}`;
}

export function formatarHora(dataHoraIso: string): string {
  const data = new Date(dataHoraIso);
  if (Number.isNaN(data.getTime())) return dataHoraIso;
  return new Intl.DateTimeFormat('pt-BR', {
    timeZone: FUSO_MACEIO,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(data);
}

export function rotuloStatus(status: StatusAgendamento | string): string {
  switch (status) {
    case 'PROXIMA':
      return 'Próxima';
    case 'CONCLUIDA':
      return 'Concluída';
    case 'CANCELADA':
      return 'Cancelada';
    default:
      return status;
  }
}

export function primeiroNome(nome: string): string {
  return nome.trim().split(/\s+/)[0] ?? nome;
}

export function iniciais(nome: string): string {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return 'M';
  if (partes.length === 1) return partes[0].charAt(0).toUpperCase();
  return `${partes[0].charAt(0)}${partes[partes.length - 1].charAt(0)}`.toUpperCase();
}

/** Gera o mês atual e o próximo, calculados em America/Maceio, para o calendário. */
export function obterMesesCalendario(): MesCalendario[] {
  const hoje = hojeEmMaceio();
  const [anoAtual, mesAtual] = hoje.split('-').map(Number);

  return [0, 1].map((deslocamento) => {
    const data = new Date(Date.UTC(anoAtual, mesAtual - 1 + deslocamento, 1, 12));
    const ano = data.getUTCFullYear();
    const mes = data.getUTCMonth() + 1;
    return {
      ano,
      mes,
      rotulo: `${NOMES_MESES[mes - 1]} ${ano}`,
      codigo: String(mes).padStart(2, '0'),
      primeiroDiaSemana: data.getUTCDay(),
      quantidadeDias: new Date(Date.UTC(ano, mes, 0)).getUTCDate(),
    };
  });
}

export function isoDoMes(mes: MesCalendario, dia: number): string {
  return `${mes.ano}-${mes.codigo}-${String(dia).padStart(2, '0')}`;
}
