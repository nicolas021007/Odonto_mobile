import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { ContextoToast, type TipoToast } from './ToastContexto';

type ToastItem = {
  id: number;
  mensagem: string;
  tipo: TipoToast;
};

let proximoId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ToastItem[]>([]);

  const remover = useCallback((id: number) => {
    setItens((atual) => atual.filter((item) => item.id !== id));
  }, []);

  const mostrarToast = useCallback(
    (mensagem: string, tipo: TipoToast = 'sucesso') => {
      const id = proximoId++;
      setItens((atual) => [...atual, { id, mensagem, tipo }]);
      window.setTimeout(() => remover(id), 5000);
    },
    [remover],
  );

  const valor = useMemo(() => ({ mostrarToast }), [mostrarToast]);

  return (
    <ContextoToast.Provider value={valor}>
      {children}
      <div
        className="pointer-events-none fixed inset-x-4 top-4 z-50 mx-auto flex max-w-md flex-col gap-2 sm:max-w-lg"
        aria-live="polite"
      >
        {itens.map((item) => (
          <div
            key={item.id}
            role={item.tipo === 'erro' ? 'alert' : 'status'}
            className="pointer-events-auto flex items-center gap-3 rounded-2xl border border-institucional/15 bg-superficie px-4 py-3 shadow-suave"
          >
            {item.tipo === 'erro' ? (
              <AlertCircle className="h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-5 w-5 shrink-0 text-institucional" aria-hidden="true" />
            )}
            <p className="flex-1 text-sm font-medium text-tinta">{item.mensagem}</p>
            <button
              type="button"
              onClick={() => remover(item.id)}
              aria-label="Fechar aviso"
              className="flex h-11 w-11 items-center justify-center rounded-xl text-tinta/70 hover:bg-suave"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </ContextoToast.Provider>
  );
}
