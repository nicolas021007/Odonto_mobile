import { LogOut, ShieldCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMelo } from '../marca/LogoMelo';
import { useToast } from '../ui/ToastContexto';
import { useAutenticacao } from '../../hooks/useAutenticacao';

export function CabecalhoDentista() {
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const { sair } = useAutenticacao();

  const aoSair = async () => {
    try {
      await sair.mutateAsync();
      mostrarToast('Você saiu com segurança.');
      navigate('/', { replace: true });
    } catch {
      mostrarToast('Não foi possível encerrar a sessão.', 'erro');
    }
  };

  return (
    <header className="flex items-center justify-between gap-2 border-b border-borda bg-superficie px-4 py-3 sm:px-6 lg:px-8">
      <Link to="/dentista" aria-label="Ir para o resumo" className="flex min-h-11 items-center">
        <LogoMelo className="h-8 w-auto sm:h-9" />
      </Link>
      <nav className="flex items-center gap-1.5" aria-label="Ações do cabeçalho">
        <span className="flex min-h-11 items-center gap-1.5 rounded-xl bg-suave px-3 text-xs font-semibold text-institucional">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          Painel Clínico
        </span>
        <button
          type="button"
          onClick={aoSair}
          disabled={sair.isPending}
          aria-label="Sair da conta"
          className="flex h-11 w-11 items-center justify-center rounded-xl bg-fundo text-textoSuave transition hover:text-tinta disabled:opacity-60"
        >
          <LogOut className="h-4 w-4" aria-hidden="true" />
        </button>
      </nav>
    </header>
  );
}
