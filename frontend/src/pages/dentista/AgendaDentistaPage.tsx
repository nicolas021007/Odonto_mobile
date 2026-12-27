import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { CalendarPlus } from 'lucide-react';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { CartaoAgendamento } from '../../features/dentista/components/CartaoAgendamento';
import { FormularioAgendamento } from '../../features/dentista/components/FormularioAgendamento';
import { useAgendamentosDentista, usePacientesDentista } from '../../hooks/useDadosDentista';
import { useProcedimentos } from '../../hooks/useDadosPaciente';
import type { StatusAgendamentoDentista } from '../../types/dentista';

type Filtro = 'Todas' | 'PROXIMA' | 'CONCLUIDA';

const FILTROS: Array<{ valor: Filtro; rotulo: string }> = [
  { valor: 'Todas', rotulo: 'Todas' },
  { valor: 'PROXIMA', rotulo: 'Próximas' },
  { valor: 'CONCLUIDA', rotulo: 'Concluídas' },
];

export function AgendaDentistaPage() {
  const localizacao = useLocation();
  const [filtro, setFiltro] = useState<Filtro>('Todas');
  const [formularioAberto, setFormularioAberto] = useState(
    Boolean((localizacao.state as { abrirFormulario?: boolean } | null)?.abrirFormulario),
  );

  const status = filtro === 'Todas' ? null : (filtro as StatusAgendamentoDentista);
  const agendamentosQuery = useAgendamentosDentista(status);
  const pacientesQuery = usePacientesDentista('');
  const procedimentosQuery = useProcedimentos();

  if (formularioAberto) {
    if (pacientesQuery.isLoading || procedimentosQuery.isLoading) {
      return <EstadoCarregamento mensagem="Preparando o agendamento..." />;
    }
    if (pacientesQuery.isError || procedimentosQuery.isError) {
      return (
        <EstadoErro
          mensagem="Não foi possível carregar pacientes e procedimentos."
          aoTentarNovamente={() => {
            void pacientesQuery.refetch();
            void procedimentosQuery.refetch();
          }}
        />
      );
    }
    return (
      <FormularioAgendamento
        pacientes={pacientesQuery.data ?? []}
        procedimentos={procedimentosQuery.data ?? []}
        aoCancelar={() => setFormularioAberto(false)}
        aoConcluir={() => setFormularioAberto(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-tinta sm:text-xl">Agenda de Consultas</h1>
        <button
          type="button"
          onClick={() => setFormularioAberto(true)}
          className="btn-primary min-h-[44px] px-3.5 text-xs"
        >
          <CalendarPlus className="h-4 w-4" aria-hidden="true" />
          Agendar
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto" role="group" aria-label="Filtrar agenda">
        {FILTROS.map(({ valor, rotulo }) => (
          <button
            key={valor}
            type="button"
            onClick={() => setFiltro(valor)}
            aria-pressed={filtro === valor}
            className={`min-h-[38px] shrink-0 rounded-xl px-3.5 text-xs font-bold transition ${
              filtro === valor
                ? 'bg-institucional text-white'
                : 'border border-borda bg-superficie text-tinta'
            }`}
          >
            {rotulo}
          </button>
        ))}
      </div>

      {agendamentosQuery.isLoading ? (
        <EstadoCarregamento mensagem="Carregando a agenda..." />
      ) : agendamentosQuery.isError || !agendamentosQuery.data ? (
        <EstadoErro
          mensagem="Não foi possível carregar a agenda."
          aoTentarNovamente={() => void agendamentosQuery.refetch()}
        />
      ) : agendamentosQuery.data.length === 0 ? (
        <EstadoVazio
          descricao={
            filtro === 'Todas'
              ? 'Nenhuma consulta agendada ainda.'
              : 'Nenhuma consulta neste filtro.'
          }
          acao={
            <button
              type="button"
              onClick={() => setFormularioAberto(true)}
              className="btn-primary mt-1 min-h-[44px] text-xs"
            >
              Agendar consulta
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {agendamentosQuery.data.map((agendamento) => (
            <CartaoAgendamento key={agendamento.id} agendamento={agendamento} />
          ))}
        </div>
      )}
    </div>
  );
}
