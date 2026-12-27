import { useDeferredValue, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { CartaoPaciente } from '../../features/dentista/components/CartaoPaciente';
import { FormularioPaciente } from '../../features/dentista/components/FormularioPaciente';
import { usePacientesDentista } from '../../hooks/useDadosDentista';

export function PacientesDentistaPage() {
  const [busca, setBusca] = useState('');
  const [formularioAberto, setFormularioAberto] = useState(false);
  const buscaDiferida = useDeferredValue(busca);
  const pacientesQuery = usePacientesDentista(buscaDiferida);

  if (formularioAberto) {
    return (
      <FormularioPaciente
        aoCancelar={() => setFormularioAberto(false)}
        aoConcluir={() => setFormularioAberto(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-tinta sm:text-xl">Pacientes & Cuidados Clínicos</h1>
        <button
          type="button"
          onClick={() => setFormularioAberto(true)}
          className="btn-primary min-h-[44px] px-3.5 text-xs"
        >
          <UserPlus className="h-4 w-4" aria-hidden="true" />
          Novo Paciente
        </button>
      </div>

      <div>
        <label htmlFor="busca-pacientes" className="sr-only">
          Buscar paciente por nome ou alergia
        </label>
        <input
          id="busca-pacientes"
          type="search"
          className="field-input text-sm"
          placeholder="Buscar paciente por nome ou alergia..."
          value={busca}
          onChange={(evento) => setBusca(evento.target.value)}
        />
        {pacientesQuery.isFetching && !pacientesQuery.isPending && (
          <p className="mt-1 text-[11px] text-textoSuave" role="status">
            Atualizando resultados...
          </p>
        )}
      </div>

      {pacientesQuery.isLoading ? (
        <EstadoCarregamento mensagem="Carregando pacientes..." />
      ) : pacientesQuery.isError || !pacientesQuery.data ? (
        <EstadoErro
          mensagem="Não foi possível carregar os pacientes."
          aoTentarNovamente={() => void pacientesQuery.refetch()}
        />
      ) : pacientesQuery.data.length === 0 ? (
        <EstadoVazio
          descricao={
            buscaDiferida.trim()
              ? 'Nenhum paciente encontrado para esta busca.'
              : 'Nenhum paciente cadastrado ainda.'
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {pacientesQuery.data.map((paciente) => (
            <CartaoPaciente key={paciente.id} paciente={paciente} />
          ))}
        </div>
      )}
    </div>
  );
}
