import { LogoMelo } from './components/marca/LogoMelo';

function App() {
  return (
    <main className="min-h-screen bg-fundo text-tinta">
      <div className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center gap-8 px-6 py-12 text-center">
        <LogoMelo className="h-auto w-56" />
        <div className="space-y-3">
          <p className="font-titulo text-sm font-semibold uppercase tracking-[0.2em] text-institucional">
            Base do projeto
          </p>
          <h1 className="font-titulo text-3xl font-bold text-tinta sm:text-4xl">
            Melo Odontologia
          </h1>
          <p className="mx-auto max-w-md text-base leading-relaxed text-tinta/75">
            Estrutura inicial pronta. As próximas fases vão habilitar autenticação, agendamento e
            gestão.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="rounded-full bg-suave px-4 py-2 text-sm font-medium text-institucional">
            Fase 1 concluída
          </span>
          <span className="rounded-full border border-institucional/20 px-4 py-2 font-mono text-xs text-tinta/70">
            v0.0.1
          </span>
        </div>
      </div>
    </main>
  );
}

export default App;
