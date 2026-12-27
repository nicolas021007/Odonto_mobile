import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { EstadoCarregamento } from '../../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../../components/ui/EstadoErro';
import { EstadoVazio } from '../../../components/ui/EstadoVazio';
import type { Disponibilidade } from '../../../types/disponibilidade';

type Props = {
  disponibilidade: Disponibilidade | undefined;
  carregando: boolean;
  temErro: boolean;
  aoTentarNovamente: () => void;
  dataFormatada: string;
  duracaoMinutos: number | undefined;
  horarioSelecionado: string | null;
  aoSelecionar: (horario: string) => void;
  aoVoltar: () => void;
  aoContinuar: () => void;
};

export function EtapaHorario({
  disponibilidade,
  carregando,
  temErro,
  aoTentarNovamente,
  dataFormatada,
  duracaoMinutos,
  horarioSelecionado,
  aoSelecionar,
  aoVoltar,
  aoContinuar,
}: Props) {
  return (
    <div className="space-y-3">
      <div>
        <h1 className="text-lg font-bold text-tinta">Escolha o horário</h1>
        <p className="text-xs text-textoSuave">
          Dia selecionado: <strong className="font-mono text-institucional">{dataFormatada}</strong>{' '}
          • Duração:{' '}
          <strong className="font-mono">{duracaoMinutos ? `${duracaoMinutos} min` : '—'}</strong>
        </p>
      </div>

      {carregando && <EstadoCarregamento mensagem="Consultando horários disponíveis..." />}

      {!carregando && temErro && <EstadoErro aoTentarNovamente={aoTentarNovamente} />}

      {!carregando && !temErro && disponibilidade?.fechado && (
        <EstadoVazio
          titulo="Sem atendimento nesta data"
          descricao={disponibilidade.motivoFechamento ?? 'A clínica está fechada neste dia.'}
          acao={
            <button type="button" onClick={aoVoltar} className="btn-secondary mt-2 text-xs">
              Escolher outro dia
            </button>
          }
        />
      )}

      {!carregando && !temErro && disponibilidade && !disponibilidade.fechado && (
        <div className="ui-card space-y-4 p-4">
          {disponibilidade.turnos.map((turno) => (
            <div key={turno.periodo} className="space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-institucional">
                {turno.periodo}
              </p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                {turno.horarios.map((slot) =>
                  slot.disponivel ? (
                    <button
                      key={slot.horario}
                      type="button"
                      onClick={() => aoSelecionar(slot.horario)}
                      aria-pressed={horarioSelecionado === slot.horario}
                      className={`flex min-h-[46px] items-center justify-center gap-1 rounded-xl font-mono text-xs font-bold transition sm:text-sm ${
                        horarioSelecionado === slot.horario
                          ? 'bg-institucional text-white ring-2 ring-confirmacao'
                          : 'border border-borda bg-fundo text-tinta hover:border-institucional'
                      }`}
                    >
                      {horarioSelecionado === slot.horario && (
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                      {slot.horario}
                    </button>
                  ) : (
                    <div
                      key={slot.horario}
                      className="day-busy flex min-h-[46px] items-center justify-center rounded-xl font-mono text-xs"
                      title={slot.motivoIndisponibilidade ?? 'Horário indisponível'}
                    >
                      {slot.horario}
                    </div>
                  ),
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mx-auto grid w-full max-w-md grid-cols-2 gap-2.5">
        <button type="button" onClick={aoVoltar} className="btn-secondary text-xs sm:text-sm">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Voltar
        </button>
        <button
          type="button"
          onClick={aoContinuar}
          disabled={!horarioSelecionado}
          className="btn-primary text-xs sm:text-sm"
        >
          Revisar Consulta
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
