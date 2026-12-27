import type { RelatorioDentista } from '../../../types/dentista';
import { formatarDataLocal } from '../../../utils/formatacao';

export function CartaoRelatorio({ relatorio }: { relatorio: RelatorioDentista }) {
  return (
    <article className="ui-card space-y-1.5 p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-tinta">{relatorio.titulo}</h2>
        <span className="rounded bg-suave px-2 py-0.5 font-mono text-[11px] font-semibold text-institucional">
          {formatarDataLocal(relatorio.dataRelatorio)}
        </span>
      </div>
      <p className="text-xs font-semibold text-institucional">
        Paciente: {relatorio.pacienteNome}
      </p>
      <p className="pt-1 text-xs leading-relaxed text-textoSuave sm:text-sm">{relatorio.resumo}</p>
    </article>
  );
}
