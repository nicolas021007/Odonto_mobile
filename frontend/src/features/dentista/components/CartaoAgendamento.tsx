import { formatarDataHora, rotuloStatus } from '../../../utils/formatacao';
import type { AgendamentoDentista } from '../../../types/dentista';

type Props = {
  agendamento: AgendamentoDentista;
  compacto?: boolean;
};

export function CartaoAgendamento({ agendamento, compacto = false }: Props) {
  const concluida = agendamento.status === 'CONCLUIDA';

  if (compacto) {
    return (
      <div className="flex flex-col gap-2 rounded-xl bg-fundo p-3.5 text-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <strong className="text-sm text-tinta">{agendamento.pacienteNome}</strong>
          <span className="text-textoSuave">
            {' '}
            • {agendamento.procedimentoTitulo} ({agendamento.duracaoMinutos} min)
          </span>
        </div>
        <span className="self-start rounded-lg border border-borda bg-superficie px-2.5 py-1 font-mono font-bold text-institucional sm:self-auto">
          {formatarDataHora(agendamento.dataHoraInicio)}
        </span>
      </div>
    );
  }

  return (
    <article className="ui-card space-y-2 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="rounded-lg bg-suave px-2.5 py-1 font-mono text-xs font-bold text-institucional">
          {formatarDataHora(agendamento.dataHoraInicio)} ({agendamento.duracaoMinutos} min)
        </span>
        <span
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
            concluida ? 'bg-fundo text-textoSuave' : 'bg-confirmacao text-white'
          }`}
        >
          {rotuloStatus(agendamento.status)}
        </span>
      </div>
      <p className="text-sm font-bold text-tinta">{agendamento.pacienteNome}</p>
      <p className="text-xs font-semibold text-institucional">
        {agendamento.procedimentoTitulo}
      </p>
      <p className="text-xs text-textoSuave">
        Observação: {agendamento.observacoes?.trim() || 'Agendado pelo consultório.'}
      </p>
    </article>
  );
}
