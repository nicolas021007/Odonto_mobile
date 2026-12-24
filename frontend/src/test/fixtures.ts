import type { Clinica } from '../types/clinica';
import type { Disponibilidade } from '../types/disponibilidade';
import type { Paciente } from '../types/paciente';
import type { Procedimento } from '../types/procedimento';
import type { Profissional } from '../types/profissional';
import { hojeEmMaceio } from '../utils/formatacao';

export const CLINICA: Clinica = {
  nome: 'Melo Odontologia',
  endereco: 'Av. Beira Mar, 1240 — Sala 204 • Aracaju/SE',
  horarioFuncionamento: 'Seg a Sex: 08h às 18h • Sáb: 08h às 12h',
  telefone: '(79) 99880-2841',
  email: 'dr.melo@meloodontologia.com.br',
  duracaoPadraoMinutos: 30,
};

export const PROCEDIMENTOS: Procedimento[] = [
  {
    id: '22222222-1111-1111-1111-111111111111',
    titulo: 'Avaliação & Check-up Preventivo',
    duracaoMinutos: 30,
    selo: 'Primeiro Passo',
    descricao: 'Avaliação completa da saúde bucal.',
    dicaCuidado: 'Sem dor. Conversa inicial e exame clínico.',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    titulo: 'Limpeza & Profilaxia',
    duracaoMinutos: 45,
    selo: 'Prevenção',
    descricao: 'Profilaxia profissional.',
    dicaCuidado: 'Remoção suave de tártaro e polimento.',
  },
];

export const PROFISSIONAIS: Profissional[] = [
  {
    id: '33333333-1111-1111-1111-111111111111',
    nome: 'Rafael de Melo',
    nomeExibicao: 'Dr. Melo',
    cro: 'CRO-SE 2841',
    especialidade: 'Clínica Geral e Endodontia',
    abordagem: 'Atendimento calmo e explicação clara.',
  },
  {
    id: '33333333-2222-2222-2222-222222222222',
    nome: 'Camila de Melo',
    nomeExibicao: 'Dra. Camila Melo',
    cro: 'CRO-SE 3190',
    especialidade: 'Ortodontia e Estética',
    abordagem: 'Cuidado minucioso focado em conforto.',
  },
];

export const PACIENTE: Paciente = {
  id: '55555555-1111-1111-1111-111111111111',
  nome: 'Lucas Andrade',
  cpf: '111.444.777-35',
  telefone: '(79) 99911-2233',
  email: 'lucas@exemplo.com',
  dataNascimento: '1992-04-18',
  primeiraConsulta: false,
  preferenciaConforto: 'Ambiente calmo e sem música',
  alergias: null,
  consultas: [],
  relatorios: [],
};

/** Primeiro dia útil (não domingo) a partir de amanhã, no fuso da clínica. */
export function proximoDiaUtil(): string {
  const hoje = hojeEmMaceio();
  const [ano, mes, dia] = hoje.split('-').map(Number);
  for (let deslocamento = 1; deslocamento <= 7; deslocamento += 1) {
    const data = new Date(Date.UTC(ano, mes - 1, dia + deslocamento, 12));
    if (data.getUTCDay() === 0) continue;
    return `${data.getUTCFullYear()}-${String(data.getUTCMonth() + 1).padStart(2, '0')}-${String(
      data.getUTCDate(),
    ).padStart(2, '0')}`;
  }
  return hoje;
}

export function disponibilidadePara(data: string): Disponibilidade {
  return {
    data,
    fechado: false,
    motivoFechamento: null,
    turnos: [
      {
        periodo: 'Manhã',
        horarios: [
          { horario: '08:00', disponivel: true, motivoIndisponibilidade: null },
          { horario: '08:30', disponivel: false, motivoIndisponibilidade: 'Horário reservado' },
          { horario: '09:00', disponivel: true, motivoIndisponibilidade: null },
        ],
      },
      {
        periodo: 'Tarde',
        horarios: [
          { horario: '14:00', disponivel: true, motivoIndisponibilidade: null },
          { horario: '14:30', disponivel: false, motivoIndisponibilidade: 'Horário reservado' },
        ],
      },
    ],
  };
}
