import { z } from 'zod';

export const mensagemSchema = z.object({
  texto: z
    .string()
    .trim()
    .min(1, 'Escreva sua dúvida antes de enviar.')
    .max(1000, 'A mensagem deve ter no máximo 1000 caracteres.'),
});

export type MensagemFormulario = z.infer<typeof mensagemSchema>;
