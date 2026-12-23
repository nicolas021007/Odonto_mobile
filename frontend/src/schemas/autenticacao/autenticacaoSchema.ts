import { z } from 'zod';

export const entradaSchema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  senha: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres.').max(64, 'A senha deve ter no máximo 64 caracteres.'),
});

export const cadastroSchema = z.object({
  email: z.string().trim().min(1, 'Informe seu e-mail.').email('Informe um e-mail válido.'),
  senha: z.string().min(8, 'A senha deve ter no mínimo 8 caracteres.').max(64, 'A senha deve ter no máximo 64 caracteres.'),
});

export type EntradaFormulario = z.infer<typeof entradaSchema>;
export type CadastroFormulario = z.infer<typeof cadastroSchema>;
