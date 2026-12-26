import { Navigate, Outlet } from 'react-router-dom';
import { LayoutDentista } from '../../components/layout/LayoutDentista';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { usePerfilDentista } from '../../hooks/useDadosDentista';
import type { ErroApi } from '../../services/api/clienteHttp';

export function AreaDentistaPage() {
  const perfilQuery = usePerfilDentista();
  const erro = perfilQuery.error as ErroApi | null;

  if (perfilQuery.isLoading) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md items-center p-4">
        <div className="w-full">
          <EstadoCarregamento mensagem="Carregando o painel clínico..." />
        </div>
      </div>
    );
  }

  if (erro?.status === 403 || erro?.status === 401) {
    return <Navigate to="/entrar-dentista" replace />;
  }

  if (perfilQuery.isError || !perfilQuery.data) {
    return (
      <div className="mx-auto flex min-h-screen w-full max-w-md items-center p-4">
        <div className="w-full">
          <EstadoErro
            mensagem="Não foi possível carregar seu perfil profissional."
            aoTentarNovamente={() => void perfilQuery.refetch()}
          />
        </div>
      </div>
    );
  }

  return (
    <LayoutDentista>
      <Outlet />
    </LayoutDentista>
  );
}
