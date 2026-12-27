import type { ReactNode } from 'react';
import { Inbox } from 'lucide-react';

type Props = {
  titulo?: string;
  descricao: string;
  acao?: ReactNode;
};

export function EstadoVazio({ titulo, descricao, acao }: Props) {
  return (
    <div className="ui-card flex flex-col items-center gap-2 p-5 text-center">
      <Inbox className="h-6 w-6 text-textoSuave/70" aria-hidden="true" />
      {titulo && <p className="text-sm font-bold text-tinta">{titulo}</p>}
      <p className="text-xs leading-relaxed text-textoSuave">{descricao}</p>
      {acao}
    </div>
  );
}
