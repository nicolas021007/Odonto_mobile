import { ArrowRight, CalendarDays, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LogoMelo } from '../../components/marca/LogoMelo';
import { useAutenticacao } from '../../hooks/useAutenticacao';

export function EscolhaPerfilPage() {
  const { usuario } = useAutenticacao();

  return (
    <main className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-8 px-5 py-10 sm:max-w-2xl lg:max-w-4xl lg:gap-10 lg:px-8 lg:py-14">
        <div className="flex flex-col items-center gap-4 text-center">
          <LogoMelo className="h-auto w-64" />
          <div className="space-y-2">
            <p className="font-titulo text-xs font-semibold uppercase tracking-[0.2em] text-institucional">
              Seu sorriso, nosso cuidado
            </p>
            <h1 className="font-titulo text-2xl font-bold text-tinta">Como você quer acessar?</h1>
            <p className="text-sm leading-relaxed text-tinta/70">
              Escolha seu perfil para continuar. Demonstração com dados fictícios.
            </p>
          </div>
        </div>

        {usuario && (
          <Link
            to={usuario.perfil === 'DENTISTA' ? '/dentista' : '/paciente'}
            className="flex min-h-14 items-center justify-between rounded-2xl bg-suave px-5 py-4 text-institucional shadow-suave sm:col-span-2"
          >
            <span className="text-sm font-semibold">
              Continuar como {usuario.perfil === 'DENTISTA' ? 'equipe' : 'paciente'}
            </span>
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Link
            to="/entrar-paciente"
            className="flex min-h-20 w-full items-center gap-4 rounded-2xl border border-institucional/15 bg-superficie p-4 text-left shadow-suave transition hover:border-institucional/40"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-suave text-institucional">
              <CalendarDays className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block font-titulo text-base font-bold text-tinta">Sou paciente</span>
              <span className="block text-sm text-tinta/70">Agendar e acompanhar consultas</span>
            </span>
            <ArrowRight className="h-5 w-5 text-institucional" aria-hidden="true" />
          </Link>

          <Link
            to="/entrar-dentista"
            className="flex min-h-20 w-full items-center gap-4 rounded-2xl border border-institucional/15 bg-superficie p-4 text-left shadow-suave transition hover:border-institucional/40"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-suave text-institucional">
              <Stethoscope className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block font-titulo text-base font-bold text-tinta">
                Sou dentista ou equipe
              </span>
              <span className="block text-sm text-tinta/70">Gerenciar agenda e atendimentos</span>
            </span>
            <ArrowRight className="h-5 w-5 text-institucional" aria-hidden="true" />
          </Link>
        </div>

        <p className="text-center text-xs text-tinta/50">
          Ambiente de demonstração · dados 100% fictícios
        </p>
      </div>
    </main>
  );
}
