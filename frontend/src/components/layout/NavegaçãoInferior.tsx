import { CalendarClock, Home, MessageCircle, UserRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ABAS = [
  { para: '/paciente', rotulo: 'Início', Icone: Home, fim: true },
  { para: '/paciente/agendar', rotulo: 'Agendar', Icone: CalendarClock, fim: false },
  { para: '/paciente/chat', rotulo: 'Chat', Icone: MessageCircle, fim: false },
  { para: '/paciente/perfil', rotulo: 'Perfil', Icone: UserRound, fim: false },
];

export function NavegaçãoInferior() {
  return (
    <div className="border-t border-borda bg-superficie pb-[max(0.375rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Navegação principal"
        className="mx-auto grid w-full max-w-lg grid-cols-4 gap-1 px-2 pt-1.5 lg:max-w-2xl"
      >
        {ABAS.map(({ para, rotulo, Icone, fim }) => (
          <NavLink
            key={para}
            to={para}
            end={fim}
            className={({ isActive }) =>
              `flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[11px] whitespace-nowrap transition ${
                isActive
                  ? 'bg-suave font-bold text-institucional'
                  : 'font-medium text-textoSuave hover:text-tinta'
              }`
            }
          >
            <Icone className="h-5 w-5" aria-hidden="true" />
            <span>{rotulo}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
