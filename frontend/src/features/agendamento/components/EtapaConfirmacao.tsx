import { Bell, Check, Home } from 'lucide-react';
import type { Procedimento } from '../../../types/procedimento';
import type { Profissional } from '../../../types/profissional';

type Props = {
  procedimento: Procedimento | undefined;
  profissional: Profissional | undefined;
  dataFormatada: string;
  horario: string;
  aoLembrar: () => void;
  aoVoltarInicio: () => void;
};

export function EtapaConfirmacao({
  procedimento,
  profissional,
  dataFormatada,
  horario,
  aoLembrar,
  aoVoltarInicio,
}: Props) {
  return (
    <div className="ui-card mx-auto max-w-2xl space-y-4 p-6 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-confirmacao text-white shadow-md">
        <Check className="h-9 w-9" strokeWidth={3} aria-hidden="true" />
      </div>

      <div className="space-y-1">
        <span className="text-[11px] font-bold uppercase tracking-wider text-institucional">
          Agendamento Confirmado
        </span>
        <h1 className="text-xl font-bold text-tinta">Consulta marcada com sucesso!</h1>
        <p className="text-xs leading-relaxed text-textoSuave sm:text-sm">
          <strong>{procedimento?.titulo}</strong> com <strong>{profissional?.nomeExibicao}</strong>{' '}
          no dia <strong>{dataFormatada}</strong> às <strong>{horario}</strong>.
        </p>
      </div>

      <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
        <button
          type="button"
          onClick={aoLembrar}
          className="btn-secondary flex-1 text-xs sm:text-sm"
        >
          <Bell className="h-4 w-4" aria-hidden="true" />
          Adicionar ao Lembrete
        </button>
        <button
          type="button"
          onClick={aoVoltarInicio}
          className="btn-primary flex-1 text-xs sm:text-sm"
        >
          <Home className="h-4 w-4" aria-hidden="true" />
          Voltar ao Início
        </button>
      </div>
    </div>
  );
}
