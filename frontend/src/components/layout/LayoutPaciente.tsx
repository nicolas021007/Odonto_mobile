import type { ReactNode } from 'react';
import { CabecalhoPaciente } from './CabecalhoPaciente';
import { NavegaçãoInferior } from './NavegaçãoInferior';

export function LayoutPaciente({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col shadow-flutuante sm:my-4 sm:min-h-[780px] sm:overflow-hidden sm:rounded-[2rem] sm:border sm:border-borda">
        <CabecalhoPaciente />
        <main className="screen-anim flex-1 space-y-5 p-4 sm:p-5">{children}</main>
        <NavegaçãoInferior />
      </div>
    </div>
  );
}
