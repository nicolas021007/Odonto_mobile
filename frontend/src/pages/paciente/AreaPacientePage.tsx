import { Navigate, Outlet } from 'react-router-dom';
import { LayoutPaciente } from '../../components/layout/LayoutPaciente';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { usePaciente } from '../../hooks/useDadosPaciente';
import type { ErroApi } from '../../services/api/clienteHttp';

export function AreaPacientePage() {
  const pacienteQuery = usePaciente();
  const erro = pacienteQuery.error as ErroApi | null;

  if (pacienteQuery.isLoading) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md items-center p-4">
        <div className="w-full">
          <EstadoCarregamento mensagem="Carregando seu perfil..." />
        </div>
      </div>
    );
  }

  if (erro?.status === 404) {
    return <Navigate to="/paciente/cadastro" replace />;
  }

  if (pacienteQuery.isError || !pacienteQuery.data) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md items-center p-4">
        <div className="w-full">
          <EstadoErro
            mensagem="Não foi possível carregar seus dados. Tente novamente."
            aoTentarNovamente={() => void pacienteQuery.refetch()}
          />
        </div>
      </div>
    );
  }

  return (
    <LayoutPaciente>
      <Outlet context={pacienteQuery.data} />
    </LayoutPaciente>
  );
}
