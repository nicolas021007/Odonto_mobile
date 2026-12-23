import { createContext, useContext } from 'react';

export type TipoToast = 'sucesso' | 'erro';

export type ToastContexto = {
  mostrarToast: (mensagem: string, tipo?: TipoToast) => void;
};

export const ContextoToast = createContext<ToastContexto | null>(null);

export function useToast(): ToastContexto {
  const contexto = useContext(ContextoToast);
  if (!contexto) {
    throw new Error('useToast deve ser usado dentro de ToastProvider.');
  }
  return contexto;
}
