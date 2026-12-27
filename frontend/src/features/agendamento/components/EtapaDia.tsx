import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { Procedimento } from '../../../types/procedimento';
import type { Profissional } from '../../../types/profissional';
import { formatarDataLocal, isoDoMes, type MesCalendario } from '../../../utils/formatacao';

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

type Props = {
  meses: MesCalendario[];
  hoje: string;
  dataSelecionada: string | null;
  procedimento: Procedimento | undefined;
  profissional: Profissional | undefined;
  aoSelecionar: (data: string) => void;
  aoVoltar: () => void;
  aoContinuar: () => void;
};

export function EtapaDia({
  meses,
  hoje,
  dataSelecionada,
  procedimento,
  profissional,
  aoSelecionar,
  aoVoltar,
  aoContinuar,
}: Props) {
  const [indiceMes, setIndiceMes] = useState(0);
  const mes = meses[indiceMes] ?? meses[0];

  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-lg font-bold text-tinta">Escolha o dia da consulta</h1>
        <p className="text-xs text-textoSuave">
          Atendimento com {profissional?.nomeExibicao} ({profissional?.cro}) •{' '}
          {procedimento?.titulo}
        </p>
      </div>

      <div className="ui-card mx-auto max-w-lg space-y-4 p-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setIndiceMes((atual) => Math.max(0, atual - 1))}
            disabled={indiceMes === 0}
            aria-label="Mês anterior"
            className={`flex min-h-[38px] items-center gap-1 rounded-xl px-3 text-xs font-bold transition disabled:opacity-40 ${
              indiceMes === 0
                ? 'border border-borda bg-fundo text-tinta'
                : 'border border-institucional bg-institucional text-white'
            }`}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            {meses[0]?.rotulo.split(' ')[0]}
          </button>
          <h2 className="text-sm font-bold text-tinta sm:text-base">{mes.rotulo}</h2>
          <button
            type="button"
            onClick={() => setIndiceMes((atual) => Math.min(meses.length - 1, atual + 1))}
            disabled={indiceMes >= meses.length - 1}
            aria-label="Próximo mês"
            className={`flex min-h-[38px] items-center gap-1 rounded-xl px-3 text-xs font-bold transition disabled:opacity-40 ${
              indiceMes >= meses.length - 1
                ? 'border border-borda bg-fundo text-tinta'
                : 'border border-institucional bg-institucional text-white'
            }`}
          >
            {meses[1]?.rotulo.split(' ')[0]}
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-bold text-institucional">
          {DIAS_SEMANA.map((dia) => (
            <div key={dia}>{dia}</div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 text-center text-xs">
          {Array.from({ length: mes.primeiroDiaSemana }, (_, indice) => (
            <div key={`vazio-${indice}`} aria-hidden="true" />
          ))}
          {Array.from({ length: mes.quantidadeDias }, (_, indice) => {
            const dia = indice + 1;
            const data = isoDoMes(mes, dia);
            const diaSemana = (mes.primeiroDiaSemana + dia - 1) % 7;
            const fechado = diaSemana === 0 || data < hoje;
            const selecionado = dataSelecionada === data;

            if (fechado) {
              return (
                <div
                  key={data}
                  className="day-busy flex h-10 items-center justify-center rounded-xl"
                  title={diaSemana === 0 ? 'Domingo: fechado' : 'Data passada'}
                >
                  {dia}
                </div>
              );
            }

            return (
              <button
                key={data}
                type="button"
                onClick={() => aoSelecionar(data)}
                aria-pressed={selecionado}
                aria-label={formatarDataLocal(data)}
                className={`h-10 rounded-xl font-bold transition ${
                  selecionado
                    ? 'bg-institucional text-white ring-2 ring-confirmacao'
                    : 'bg-fundo text-tinta hover:bg-suave'
                }`}
              >
                {dia}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDF1EE] pt-3 text-[11px] text-textoSuave">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3.5 w-3.5 rounded bg-institucional" /> Selecionado
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-3.5 w-3.5 rounded border border-[#CFD7D1] bg-fundo" />{' '}
            Disponível
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="day-busy inline-block h-3.5 w-3.5 rounded" /> Ocupado / Fechado
          </span>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2.5">
        <button type="button" onClick={aoVoltar} className="btn-secondary text-xs sm:text-sm">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </button>
        <button
          type="button"
          onClick={aoContinuar}
          disabled={!dataSelecionada}
          className="btn-primary text-xs sm:text-sm"
        >
          Ver Horários
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
