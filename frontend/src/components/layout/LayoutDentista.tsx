import type { ReactNode } from 'react';
import { CabecalhoDentista } from './CabecalhoDentista';
import { NavegaçãoInferiorDentista } from './NavegaçãoInferiorDentista';

export function LayoutDentista({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col shadow-flutuante sm:my-4 sm:min-h-[780px] sm:overflow-hidden sm:rounded-[2rem] sm:border sm:border-borda">
        <CabecalhoDentista />
        <main className="screen-anim flex-1 space-y-5 p-4 sm:p-5">{children}</main>
        <NavegaçãoInferiorDentista />
      </div>
    </div>
  );
}
