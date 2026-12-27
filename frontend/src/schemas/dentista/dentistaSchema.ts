import { z } from 'zod';
import { hojeEmMaceio } from '../../utils/formatacao';

const uuidObrigatorio = z.string().uuid('Selecione uma opção válida.');

export const agendamentoDentistaSchema = z.object({
  pacienteId: uuidObrigatorio,
  procedimentoId: uuidObrigatorio,
  data: z
    .string()
    .min(1, 'Selecione a data.')
    .refine((valor) => valor >= hojeEmMaceio(), 'A data não pode ser anterior a hoje.'),
  horario: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Selecione um horário válido.'),
  observacoes: z.string().trim().max(500, 'As observações devem ter no máximo 500 caracteres.'),
});

export type AgendamentoDentistaFormulario = z.infer<typeof agendamentoDentistaSchema>;

export const pacienteDentistaSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Informe o nome completo do paciente.')
    .max(150, 'O nome deve ter no máximo 150 caracteres.'),
  telefone: z
    .string()
    .trim()
    .min(8, 'Informe um telefone válido.')
    .max(20, 'O telefone deve ter no máximo 20 caracteres.'),
  dataNascimento: z
    .string()
    .min(1, 'Informe a data de nascimento.')
    .refine((valor) => !Number.isNaN(Date.parse(valor)), 'Informe uma data válida.')
    .refine((valor) => valor <= hojeEmMaceio(), 'A data não pode ser futura.'),
  alergias: z
    .string()
    .trim()
    .min(1, 'Informe as alergias ou restrições (ex.: Sem alergia).')
    .max(500, 'As alergias devem ter no máximo 500 caracteres.'),
  observacoesClinicas: z
    .string()
    .trim()
    .max(2000, 'As observações clínicas devem ter no máximo 2000 caracteres.'),
});

export type PacienteDentistaFormulario = z.infer<typeof pacienteDentistaSchema>;

export const observacoesClinicasSchema = z.object({
  observacoes: z
    .string()
    .trim()
    .min(1, 'Informe as observações clínicas.')
    .max(2000, 'As observações clínicas devem ter no máximo 2000 caracteres.'),
});

export type ObservacoesClinicasFormulario = z.infer<typeof observacoesClinicasSchema>;

export const relatorioDentistaSchema = z.object({
  pacienteId: uuidObrigatorio,
  titulo: z
    .string()
    .trim()
    .min(3, 'Informe o título do relatório.')
    .max(200, 'O título deve ter no máximo 200 caracteres.'),
  resumo: z
    .string()
    .trim()
    .min(5, 'Informe o resumo clínico.')
    .max(4000, 'O resumo deve ter no máximo 4000 caracteres.'),
});

export type RelatorioDentistaFormulario = z.infer<typeof relatorioDentistaSchema>;

export const perfilProfissionalSchema = z.object({
  nome: z.string().trim().min(3, 'Informe o nome completo.').max(150, 'Máximo de 150 caracteres.'),
  nomeExibicao: z
    .string()
    .trim()
    .min(2, 'Informe o nome de exibição.')
    .max(150, 'Máximo de 150 caracteres.'),
  cro: z.string().trim().min(3, 'Informe o registro CRO.').max(30, 'Máximo de 30 caracteres.'),
  especialidade: z
    .string()
    .trim()
    .min(3, 'Informe a especialidade.')
    .max(150, 'Máximo de 150 caracteres.'),
  abordagem: z.string().trim().max(1000, 'Máximo de 1000 caracteres.'),
  clinicaNome: z
    .string()
    .trim()
    .min(2, 'Informe o nome do consultório.')
    .max(150, 'Máximo de 150 caracteres.'),
  endereco: z.string().trim().min(3, 'Informe o endereço.').max(255, 'Máximo de 255 caracteres.'),
  horarioFuncionamento: z
    .string()
    .trim()
    .min(3, 'Informe o horário de atendimento.')
    .max(150, 'Máximo de 150 caracteres.'),
  telefone: z.string().trim().min(8, 'Informe um telefone válido.').max(20, 'Máximo de 20 caracteres.'),
  email: z.string().trim().email('Informe um e-mail válido.').max(255, 'Máximo de 255 caracteres.'),
  duracaoPadraoMinutos: z.coerce
    .number({ invalid_type_error: 'Informe a duração padrão.' })
    .int('Informe um número inteiro de minutos.')
    .min(15, 'A duração mínima é de 15 minutos.')
    .max(120, 'A duração máxima é de 120 minutos.'),
});

export type PerfilProfissionalFormulario = z.infer<typeof perfilProfissionalSchema>;

/** Horários da grade da clínica, em passos de 30 minutos (08:00 às 17:30). */
export const HORARIOS_AGENDA = Array.from({ length: 20 }, (_, indice) => {
  const total = 8 * 60 + indice * 30;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
});

export const DURACOES_PADRAO = [20, 30, 45, 60];
