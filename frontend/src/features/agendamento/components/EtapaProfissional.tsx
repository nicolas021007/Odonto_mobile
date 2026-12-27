import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import type { Procedimento } from '../../../types/procedimento';
import type { Profissional } from '../../../types/profissional';
import { iniciais } from '../../../utils/formatacao';

type Props = {
  profissionais: Profissional[];
  procedimento: Procedimento | undefined;
  selecionadoId: string | null;
  aoSelecionar: (id: string) => void;
  aoVoltar: () => void;
  aoContinuar: () => void;
};

export function EtapaProfissional({
  profissionais,
  procedimento,
  selecionadoId,
  aoSelecionar,
  aoVoltar,
  aoContinuar,
}: Props) {
  return (
    <div className="space-y-3">
      <div className="ui-card flex items-center justify-between gap-2 bg-[#F3FAF4] p-3.5 text-xs">
        <span>
          Procedimento: <strong className="text-tinta">{procedimento?.titulo}</strong>
        </span>
        {procedimento && (
          <span className="flex shrink-0 items-center gap-1 font-mono font-bold text-institucional">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {procedimento.duracaoMinutos} min
          </span>
        )}
      </div>

      <div>
        <h1 className="text-lg font-bold text-tinta">Escolha o profissional</h1>
        <p className="text-xs text-textoSuave">
          Conheça a especialidade e o registro CRO de quem vai te atender.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {profissionais.map((pessoa) => {
          const selecionado = selecionadoId === pessoa.id;
          return (
            <button
              key={pessoa.id}
              type="button"
              onClick={() => aoSelecionar(pessoa.id)}
              aria-pressed={selecionado}
              className={`flex w-full items-start gap-3.5 rounded-2xl border-2 p-4 text-left transition ${
                selecionado
                  ? 'border-institucional bg-suave'
                  : 'border-borda bg-superficie hover:border-[#9CC5A8]'
              }`}
            >
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-institucional text-base font-bold text-white">
                {iniciais(pessoa.nome)}
              </div>
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-sm font-bold text-tinta sm:text-base">
                    {pessoa.nomeExibicao}
                  </h2>
                  <span className="rounded-md border border-borda bg-superficie px-2 py-0.5 font-mono text-[11px] font-bold text-institucional">
                    {pessoa.cro}
                  </span>
                </div>
                <p className="text-xs font-semibold text-institucional">{pessoa.especialidade}</p>
                <p className="text-xs leading-relaxed text-textoSuave">{pessoa.abordagem}</p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2.5 pt-1">
        <button type="button" onClick={aoVoltar} className="btn-secondary text-xs sm:text-sm">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </button>
        <button type="button" onClick={aoContinuar} className="btn-primary text-xs sm:text-sm">
          Escolher Dia
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
