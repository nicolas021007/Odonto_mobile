import { z } from 'zod';

const cpfRegex = /^\d{3}\.\d{3}\.\d{3}-\d{2}$/;

export const cadastroPacienteSchema = z.object({
  nome: z
    .string()
    .trim()
    .min(3, 'Informe seu nome completo.')
    .max(150, 'O nome deve ter no máximo 150 caracteres.'),
  cpf: z.string().trim().regex(cpfRegex, 'Informe o CPF no formato 000.000.000-00.'),
  telefone: z
    .string()
    .trim()
    .min(8, 'Informe um telefone válido.')
    .max(20, 'O telefone deve ter no máximo 20 caracteres.'),
  dataNascimento: z
    .string()
    .min(1, 'Informe sua data de nascimento.')
    .refine((valor) => !Number.isNaN(Date.parse(valor)), 'Informe uma data válida.')
    .refine((valor) => valor <= new Date().toISOString().slice(0, 10), 'A data não pode ser futura.'),
  primeiraConsulta: z.boolean(),
  preferenciaConforto: z
    .string()
    .trim()
    .max(255, 'A preferência deve ter no máximo 255 caracteres.'),
  alergias: z.string().trim().max(1000, 'As alergias devem ter no máximo 1000 caracteres.'),
});

export type CadastroPacienteFormulario = z.infer<typeof cadastroPacienteSchema>;

export const preferenciaConfortoSchema = z.object({
  preferencia: z
    .string()
    .trim()
    .min(1, 'Informe sua preferência de conforto.')
    .max(255, 'A preferência deve ter no máximo 255 caracteres.'),
});

export type PreferenciaConfortoFormulario = z.infer<typeof preferenciaConfortoSchema>;

/** Formata dígitos digitados em CPF progressivamente (000.000.000-00). */
export function formatarCpf(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  if (digitos.length <= 3) return digitos;
  if (digitos.length <= 6) return `${digitos.slice(0, 3)}.${digitos.slice(3)}`;
  if (digitos.length <= 9) return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6)}`;
  return `${digitos.slice(0, 3)}.${digitos.slice(3, 6)}.${digitos.slice(6, 9)}-${digitos.slice(9)}`;
}
