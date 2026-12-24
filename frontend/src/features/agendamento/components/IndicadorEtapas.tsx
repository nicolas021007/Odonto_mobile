const ETAPAS = [
  '1. Procedimento',
  '2. Profissional',
  '3. Dia',
  '4. Horário',
  '5. Revisão',
  '6. Confirmado',
];

export function IndicadorEtapas({ etapa }: { etapa: number }) {
  return (
    <div className="ui-card space-y-2.5 p-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-institucional">{ETAPAS[etapa - 1]}</span>
        <span className="font-mono text-[11px] font-semibold text-textoSuave">
          Etapa {etapa} de 6
        </span>
      </div>
      <div className="grid grid-cols-6 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4, 5, 6].map((numero) => (
          <div
            key={numero}
            className={`h-1.5 rounded-full ${
              numero < etapa ? 'bg-confirmacao' : numero === etapa ? 'bg-institucional' : 'bg-[#E2E7E3]'
            }`}
          />
        ))}
      </div>
    </div>
  );
}
