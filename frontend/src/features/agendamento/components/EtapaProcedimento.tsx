import { ArrowRight, Clock, Heart } from 'lucide-react';
import type { Procedimento } from '../../../types/procedimento';

type Props = {
  procedimentos: Procedimento[];
  selecionadoId: string | null;
  aoSelecionar: (id: string) => void;
  aoContinuar: () => void;
};

export function EtapaProcedimento({
  procedimentos,
  selecionadoId,
  aoSelecionar,
  aoContinuar,
}: Props) {
  return (
    <div className="space-y-3">
      <div className="px-0.5">
        <h1 className="text-lg font-bold text-tinta">O que você precisa hoje?</h1>
        <p className="text-xs text-textoSuave">
          Cada tratamento mostra o tempo estimado na cadeira odontológica.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {procedimentos.map((item) => {
          const selecionado = selecionadoId === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => aoSelecionar(item.id)}
              aria-pressed={selecionado}
              className={`w-full space-y-2 rounded-2xl border-2 p-4 text-left transition ${
                selecionado
                  ? 'border-institucional bg-suave'
                  : 'border-borda bg-superficie hover:border-[#9CC5A8]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                    selecionado ? 'bg-institucional text-white' : 'bg-fundo text-tinta'
                  }`}
                >
                  {item.selo}
                </span>
                <span className="flex items-center gap-1 font-mono text-xs font-bold text-institucional">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {item.duracaoMinutos} min
                </span>
              </div>
              <h2 className="text-sm font-bold text-tinta">{item.titulo}</h2>
              <p className="text-xs leading-relaxed text-textoSuave">{item.descricao}</p>
              <p className="flex items-start gap-1.5 rounded-xl border border-borda bg-superficie/80 px-2.5 py-1.5 text-[11px] font-medium text-institucional">
                <Heart className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {item.dicaCuidado}
              </p>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={aoContinuar}
        className="btn-primary mx-auto w-full text-sm sm:max-w-md"
      >
        Continuar para Profissional
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
