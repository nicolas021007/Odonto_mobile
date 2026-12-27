import { useState } from 'react';
import { FilePlus2 } from 'lucide-react';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { CartaoRelatorio } from '../../features/dentista/components/CartaoRelatorio';
import { FormularioRelatorio } from '../../features/dentista/components/FormularioRelatorio';
import { usePacientesDentista, useRelatoriosDentista } from '../../hooks/useDadosDentista';

export function RelatoriosDentistaPage() {
  const [formularioAberto, setFormularioAberto] = useState(false);
  const relatoriosQuery = useRelatoriosDentista();
  const pacientesQuery = usePacientesDentista('');

  if (formularioAberto) {
    if (pacientesQuery.isLoading) {
      return <EstadoCarregamento mensagem="Preparando o relatório..." />;
    }
    if (pacientesQuery.isError) {
      return (
        <EstadoErro
          mensagem="Não foi possível carregar os pacientes."
          aoTentarNovamente={() => void pacientesQuery.refetch()}
        />
      );
    }
    return (
      <FormularioRelatorio
        pacientes={pacientesQuery.data ?? []}
        aoCancelar={() => setFormularioAberto(false)}
        aoConcluir={() => setFormularioAberto(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-lg font-bold text-tinta sm:text-xl">Relatórios de Atendimento</h1>
        <button
          type="button"
          onClick={() => setFormularioAberto(true)}
          className="btn-primary min-h-[44px] px-3.5 text-xs"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden="true" />
          Novo Relatório
        </button>
      </div>

      {relatoriosQuery.isLoading ? (
        <EstadoCarregamento mensagem="Carregando relatórios..." />
      ) : relatoriosQuery.isError || !relatoriosQuery.data ? (
        <EstadoErro
          mensagem="Não foi possível carregar os relatórios."
          aoTentarNovamente={() => void relatoriosQuery.refetch()}
        />
      ) : relatoriosQuery.data.length === 0 ? (
        <EstadoVazio
          descricao="Nenhum relatório registrado ainda."
          acao={
            <button
              type="button"
              onClick={() => setFormularioAberto(true)}
              className="btn-primary mt-1 min-h-[44px] text-xs"
            >
              Novo relatório
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {relatoriosQuery.data.map((relatorio) => (
            <CartaoRelatorio key={relatorio.id} relatorio={relatorio} />
          ))}
        </div>
      )}
    </div>
  );
}
