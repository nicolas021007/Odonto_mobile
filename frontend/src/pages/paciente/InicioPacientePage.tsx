import { CalendarDays, Clock, HeartHandshake, Plus, Sparkles, Zap } from 'lucide-react';
import { Link, useNavigate, useOutletContext } from 'react-router-dom';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { useToast } from '../../components/ui/ToastContexto';
import { useAgendamentos, useClinica, useProcedimentos } from '../../hooks/useDadosPaciente';
import type { Paciente } from '../../types/paciente';
import { formatarDataLocal, formatarHora, primeiroNome } from '../../utils/formatacao';

export function InicioPacientePage() {
  const paciente = useOutletContext<Paciente>();
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const clinicaQuery = useClinica();
  const procedimentosQuery = useProcedimentos();
  const agendamentosQuery = useAgendamentos();

  const procedimentos = procedimentosQuery.data ?? [];
  const proximas = (agendamentosQuery.data ?? []).filter((item) => item.status === 'PROXIMA');

  const iniciarUrgencia = () => {
    const urgencia = procedimentos.find((item) => item.titulo.includes('Urgência'));
    if (!urgencia) {
      navigate('/paciente/agendar');
      return;
    }
    mostrarToast('Encaixe Prioritário: selecionamos Urgência / Dor ou Desconforto.');
    navigate('/paciente/agendar', {
      state: { procedimentoId: urgencia.id, etapaInicial: 3 },
    });
  };

  return (
    <div className="space-y-5">
      <div className="space-y-4 rounded-2xl bg-gradient-to-br from-institucional to-institucionalEscuro p-5 text-white shadow-flutuante sm:p-6 lg:p-8">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
            {clinicaQuery.data?.nome ?? 'Melo Odontologia'}
          </span>
          <span className="text-xs font-semibold text-confirmacaoSuave">
            ● Horários disponíveis
          </span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-xl font-bold leading-snug sm:text-2xl">
            Olá, {primeiroNome(paciente.nome)} — seu sorriso em boas mãos.
          </h1>
          <p className="text-xs leading-relaxed text-white/85 sm:text-sm">
            Aqui você escolhe o tratamento, vê o tempo estimado de atendimento e agenda sem pressa
            nem filas.
          </p>
        </div>

        <div className="flex flex-col gap-2.5 pt-1 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate('/paciente/agendar')}
            className="btn-accent flex-1 text-sm"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Agendar Consulta
          </button>
          <button
            type="button"
            onClick={iniciarUrgencia}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl bg-white/15 px-4 text-xs font-semibold text-white transition hover:bg-white/25 sm:text-sm"
          >
            <Zap className="h-4 w-4" aria-hidden="true" />
            Estou com dor / Urgência
          </button>
        </div>
      </div>

      <div className="ui-card flex flex-col gap-3 border-l-4 border-l-confirmacao p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-0.5">
          <span className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-institucional">
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            Cuidado Sem Pressa
          </span>
          <p className="text-xs font-medium text-tinta sm:text-sm">
            {paciente.preferenciaConforto ||
              'Conte como podemos tornar seu atendimento mais confortável e tranquilo.'}
          </p>
        </div>
        <Link to="/paciente/perfil" className="btn-secondary shrink-0 px-3.5 text-xs">
          Ajustar preferência
        </Link>
      </div>

      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-tinta sm:text-base">
            Procedimentos e Duração Estimada
          </h2>
          <button
            type="button"
            onClick={() => navigate('/paciente/agendar')}
            className="text-xs font-bold text-institucional hover:underline"
          >
            Ver todos →
          </button>
        </div>

        {procedimentosQuery.isLoading && (
          <EstadoCarregamento mensagem="Carregando procedimentos..." />
        )}
        {procedimentosQuery.isError && (
          <EstadoErro aoTentarNovamente={() => void procedimentosQuery.refetch()} />
        )}
        {procedimentosQuery.isSuccess && procedimentos.length === 0 && (
          <EstadoVazio descricao="Nenhum procedimento disponível no momento." />
        )}
        {procedimentos.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {procedimentos.slice(0, 4).map((proc) => (
              <button
                key={proc.id}
                type="button"
                onClick={() =>
                  navigate('/paciente/agendar', {
                    state: { procedimentoId: proc.id, etapaInicial: 2 },
                  })
                }
                className="ui-card space-y-1.5 p-4 text-left transition hover:border-institucional"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-suave px-2.5 py-0.5 text-[10px] font-bold text-institucional">
                    {proc.selo}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-xs font-semibold text-textoSuave">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {proc.duracaoMinutos} min
                  </span>
                </div>
                <p className="text-sm font-bold text-tinta">{proc.titulo}</p>
                <p className="line-clamp-2 text-xs text-textoSuave">{proc.dicaCuidado}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-tinta sm:text-base">Suas Próximas Consultas</h2>
          <span className="rounded-full bg-suave px-2.5 py-0.5 text-xs font-bold text-institucional">
            {proximas.length} agendada(s)
          </span>
        </div>

        {agendamentosQuery.isLoading && <EstadoCarregamento mensagem="Carregando consultas..." />}
        {agendamentosQuery.isError && (
          <EstadoErro aoTentarNovamente={() => void agendamentosQuery.refetch()} />
        )}
        {agendamentosQuery.isSuccess && proximas.length === 0 && (
          <EstadoVazio descricao="Você não possui consultas futuras no momento." />
        )}

        {proximas.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-2">
            {proximas.map((item) => (
              <div key={item.id} className="ui-card space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-institucional">
                      {item.procedimentoTitulo}
                    </p>
                    <p className="text-xs text-textoSuave">
                      {item.profissionalNomeExibicao} • {item.profissionalCro}
                    </p>
                  </div>
                  <span className="shrink-0 rounded-full bg-confirmacao px-2.5 py-1 text-[10px] font-bold text-white">
                    Confirmada
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#EDF1EE] pt-2 text-xs font-semibold text-tinta">
                  <span className="flex items-center gap-1">
                    <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatarDataLocal(item.dataHoraInicio.slice(0, 10))}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatarHora(item.dataHoraInicio)} ({item.duracaoMinutos} min)
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="flex items-center justify-center gap-1.5 pb-2 text-[11px] text-textoSuave">
        <Sparkles className="h-3.5 w-3.5 text-confirmacao" aria-hidden="true" />
        Atendimento acolhedor, claro e sem pressa
      </div>
    </div>
  );
}
