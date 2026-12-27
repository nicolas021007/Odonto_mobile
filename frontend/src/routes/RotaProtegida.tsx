import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { LogoMelo } from '../components/marca/LogoMelo';
import { useToast } from '../components/ui/ToastContexto';
import { useAutenticacao } from '../hooks/useAutenticacao';
import type { PerfilUsuario } from '../types/usuario';

type Props = {
  perfil: PerfilUsuario;
  titulo?: string;
  children: ReactNode;
};

export function RotaProtegida({ perfil, titulo, children }: Props) {
  const localizacao = useLocation();
  const { usuario, carregando, sair } = useAutenticacao();
  const { mostrarToast } = useToast();

  if (carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-fundo px-5" role="status">
        <p className="text-sm font-medium text-tinta/70">Carregando...</p>
      </main>
    );
  }

  if (!usuario) {
    const entrada = perfil === 'DENTISTA' ? '/entrar-dentista' : '/entrar-paciente';
    return <Navigate to={entrada} state={{ de: localizacao.pathname }} replace />;
  }

  if (usuario.perfil !== perfil) {
    const inicio = usuario.perfil === 'DENTISTA' ? '/dentista' : '/paciente';
    return <Navigate to={inicio} replace />;
  }

  const aoSair = async () => {
    try {
      await sair.mutateAsync();
      mostrarToast('Você saiu com segurança.');
    } catch {
      mostrarToast('Não foi possível encerrar a sessão.', 'erro');
    }
  };

  if (!titulo) {
    return <>{children}</>;
  }

  return (
    <main className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <header className="border-b border-institucional/10 bg-superficie px-5 py-3">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3 sm:max-w-2xl lg:max-w-4xl">
          <LogoMelo className="h-10 w-auto" />
          <button
            type="button"
            onClick={aoSair}
            disabled={sair.isPending}
            aria-label="Sair da conta"
            className="flex h-11 items-center gap-2 rounded-xl border border-institucional/15 px-3 text-sm font-semibold text-institucional hover:bg-suave disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sair
          </button>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8 sm:max-w-2xl lg:max-w-4xl">
        <div>
          <p className="font-titulo text-xs font-semibold uppercase tracking-[0.18em] text-institucional">
            {perfil === 'DENTISTA' ? 'Área da equipe' : 'Área do paciente'}
          </p>
          <h1 className="mt-1 font-titulo text-2xl font-bold text-tinta">{titulo}</h1>
          <p className="mt-1 text-sm text-tinta/60">{usuario.email}</p>
        </div>
        <div className="rounded-2xl border border-institucional/10 bg-superficie p-5 shadow-suave">
          {children}
        </div>
      </div>
    </main>
  );
}
