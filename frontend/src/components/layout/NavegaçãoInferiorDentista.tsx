import { CalendarClock, FileText, LayoutDashboard, Stethoscope, UsersRound } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const ABAS = [
  { para: '/dentista', rotulo: 'Resumo', Icone: LayoutDashboard, fim: true },
  { para: '/dentista/agenda', rotulo: 'Agenda', Icone: CalendarClock, fim: false },
  { para: '/dentista/pacientes', rotulo: 'Pacientes', Icone: UsersRound, fim: false },
  { para: '/dentista/relatorios', rotulo: 'Relatórios', Icone: FileText, fim: false },
  { para: '/dentista/perfil', rotulo: 'Perfil', Icone: Stethoscope, fim: false },
];

export function NavegaçãoInferiorDentista() {
  return (
    <div className="border-t border-borda bg-superficie pb-[max(0.375rem,env(safe-area-inset-bottom))]">
      <nav
        aria-label="Navegação principal"
        className="mx-auto grid w-full max-w-xl grid-cols-5 gap-0.5 px-1 pt-1.5 lg:max-w-3xl"
      >
        {ABAS.map(({ para, rotulo, Icone, fim }) => (
          <NavLink
            key={para}
            to={para}
            end={fim}
            className={({ isActive }) =>
              `flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl text-[10.5px] whitespace-nowrap transition sm:text-[11px] ${
                isActive
                  ? 'bg-suave font-bold text-institucional'
                  : 'font-medium text-textoSuave hover:text-tinta'
              }`
            }
          >
            <Icone className="h-[18px] w-[18px]" aria-hidden="true" />
            <span>{rotulo}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
