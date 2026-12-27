import { z } from 'zod';

export const entradaSchema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  senha: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres.').max(64, 'A senha deve ter no máximo 64 caracteres.'),
});

export const cadastroSchema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  senha: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres.').max(64, 'A senha deve ter no máximo 64 caracteres.'),
});

export const cadastroDentistaSchema = z.object({
  nome: z.string().trim().min(1, 'Informe seu nome completo.').max(150, 'O nome deve ter no máximo 150 caracteres.'),
  nomeExibicao: z.string().trim().min(1, 'Informe o nome de exibição.').max(150, 'O nome de exibição deve ter no máximo 150 caracteres.'),
  cro: z.string().trim().min(1, 'Informe o CRO.').max(30, 'O CRO deve ter no máximo 30 caracteres.'),
  especialidade: z.string().trim().min(1, 'Informe a especialidade.').max(150, 'A especialidade deve ter no máximo 150 caracteres.'),
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  senha: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres.').max(64, 'A senha deve ter no máximo 64 caracteres.'),
});

export type EntradaFormulario = z.infer<typeof entradaSchema>;
export type CadastroFormulario = z.infer<typeof cadastroSchema>;
export type CadastroDentistaFormulario = z.infer<typeof cadastroDentistaSchema>;
