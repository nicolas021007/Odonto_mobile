import { LoaderCircle } from 'lucide-react';

type Props = {
  mensagem?: string;
};

export function EstadoCarregamento({ mensagem = 'Carregando...' }: Props) {
  return (
    <div className="ui-card flex min-h-[160px] flex-col items-center justify-center gap-2 p-6" role="status">
      <LoaderCircle className="h-6 w-6 animate-spin text-institucional" aria-hidden="true" />
      <p className="text-sm font-medium text-textoSuave">{mensagem}</p>
    </div>
  );
}
