import { ArrowLeft, Check } from 'lucide-react';
import type { Clinica } from '../../../types/clinica';
import type { Paciente } from '../../../types/paciente';
import type { Procedimento } from '../../../types/procedimento';
import type { Profissional } from '../../../types/profissional';

type Props = {
  paciente: Paciente;
  clinica: Clinica | undefined;
  procedimento: Procedimento | undefined;
  profissional: Profissional | undefined;
  dataFormatada: string;
  horario: string;
  confirmando: boolean;
  aoVoltar: () => void;
  aoConfirmar: () => void;
};

export function EtapaRevisao({
  paciente,
  clinica,
  procedimento,
  profissional,
  dataFormatada,
  horario,
  confirmando,
  aoVoltar,
  aoConfirmar,
}: Props) {
  const linhas = [
    { rotulo: 'Paciente', valor: paciente.nome, destaque: false },
    { rotulo: 'Consultório', valor: clinica?.nome ?? 'Melo Odontologia', destaque: true },
    {
      rotulo: 'Profissional',
      valor: `${profissional?.nomeExibicao ?? ''} (${profissional?.cro ?? ''})`,
      destaque: false,
    },
    { rotulo: 'Procedimento', valor: procedimento?.titulo ?? '', destaque: false },
    {
      rotulo: 'Duração estimada',
      valor: procedimento ? `${procedimento.duracaoMinutos} min` : '—',
      destaque: true,
      mono: true,
    },
  ];

  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-lg font-bold text-tinta">Revise os detalhes</h1>
        <p className="text-xs text-textoSuave">
          Confira se todas as informações estão certas antes de confirmar.
        </p>
      </div>

      <div className="ui-card mx-auto max-w-2xl space-y-3 p-5 text-xs sm:text-sm">
        {linhas.map((linha) => (
          <div
            key={linha.rotulo}
            className="flex justify-between gap-2 border-b border-[#F0F3F1] py-1.5"
          >
            <span className="text-textoSuave">{linha.rotulo}</span>
            <strong
              className={`text-right ${linha.destaque ? 'text-institucional' : 'text-tinta'} ${
                'mono' in linha && linha.mono ? 'font-mono' : ''
              }`}
            >
              {linha.valor}
            </strong>
          </div>
        ))}
        <div className="rounded-2xl border border-[#BBDAC3] bg-suave p-3.5 text-center">
          <span className="block text-[10px] font-bold uppercase tracking-wider text-institucional">
            Data e Horário
          </span>
          <strong className="font-mono text-base text-tinta">
            {dataFormatada} às {horario}
          </strong>
        </div>
      </div>

      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2.5">
        <button type="button" onClick={aoVoltar} className="btn-secondary text-xs sm:text-sm">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Alterar
        </button>
        <button
          type="button"
          onClick={aoConfirmar}
          disabled={confirmando}
          className="btn-primary text-xs sm:text-sm"
        >
          <Check className="h-4 w-4" aria-hidden="true" />
          {confirmando ? 'Confirmando...' : 'Confirmar Consulta'}
        </button>
      </div>
    </div>
  );
}
