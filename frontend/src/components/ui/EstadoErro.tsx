import { AlertTriangle, RefreshCw } from 'lucide-react';

type Props = {
  mensagem?: string;
  aoTentarNovamente?: () => void;
};

export function EstadoErro({
  mensagem = 'Não foi possível carregar as informações. Tente novamente.',
  aoTentarNovamente,
}: Props) {
  return (
    <div className="ui-card flex flex-col items-center gap-3 p-6 text-center" role="alert">
      <AlertTriangle className="h-7 w-7 text-[#B45309]" aria-hidden="true" />
      <p className="text-sm font-medium text-tinta">{mensagem}</p>
      {aoTentarNovamente && (
        <button type="button" onClick={aoTentarNovamente} className="btn-secondary text-xs">
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          Tentar novamente
        </button>
      )}
    </div>
  );
}
