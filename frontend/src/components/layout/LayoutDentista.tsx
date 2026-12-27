import type { ReactNode } from 'react';
import { CabecalhoDentista } from './CabecalhoDentista';
import { NavegaçãoInferiorDentista } from './NavegaçãoInferiorDentista';

export function LayoutDentista({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)] sm:px-4 lg:px-6">
      <div className="mx-auto flex w-full flex-1 flex-col shadow-flutuante sm:my-4 sm:max-w-3xl sm:min-h-[780px] sm:overflow-hidden sm:rounded-[2rem] sm:border sm:border-borda lg:my-6 lg:max-w-[1220px] lg:rounded-3xl">
        <CabecalhoDentista />
        <main className="screen-anim flex-1 space-y-5 p-4 sm:p-6 lg:p-8">{children}</main>
        <NavegaçãoInferiorDentista />
      </div>
    </div>
  );
}
