import { ArrowRight, CalendarPlus, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { CartaoAgendamento } from '../../features/dentista/components/CartaoAgendamento';
import { usePerfilDentista, useResumoDentista } from '../../hooks/useDadosDentista';

export function ResumoDentistaPage() {
  const navigate = useNavigate();
  const resumoQuery = useResumoDentista();
  const perfilQuery = usePerfilDentista();

  if (resumoQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando o resumo do consultório..." />;
  }

  if (resumoQuery.isError || !resumoQuery.data) {
    return (
      <EstadoErro
        mensagem="Não foi possível carregar o resumo do consultório."
        aoTentarNovamente={() => void resumoQuery.refetch()}
      />
    );
  }

  const resumo = resumoQuery.data;
  const perfil = perfilQuery.data;

  const indicadores = [
    {
      rotulo: 'Atendimentos / Mês',
      valor: resumo.atendimentosNoMes,
      legenda: 'No mês atual',
      borda: 'border-t-confirmacao',
      corValor: 'text-institucional',
      corLegenda: 'text-confirmacao',
    },
    {
      rotulo: 'Pacientes',
      valor: resumo.totalPacientes,
      legenda: 'Cadastrados',
      borda: 'border-t-institucional',
      corValor: 'text-tinta',
      corLegenda: 'text-institucional',
    },
    {
      rotulo: 'Próximas',
      valor: resumo.proximas,
      legenda: 'Na agenda',
      borda: 'border-t-confirmacao',
      corValor: 'text-tinta',
      corLegenda: 'text-confirmacao',
    },
    {
      rotulo: 'Concluídas',
      valor: resumo.concluidas,
      legenda: 'Realizadas',
      borda: 'border-t-institucional',
      corValor: 'text-tinta',
      corLegenda: 'text-textoSuave',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="ui-card flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between lg:p-6">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-institucional">
            {perfil ? `${perfil.cro} • ${perfil.clinicaNome}` : 'Painel Clínico'}
          </span>
          <h1 className="text-lg font-bold text-tinta sm:text-xl">Visão Geral do Consultório</h1>
          <p className="text-xs text-textoSuave">
            {perfil
              ? `${perfil.nome} — acompanhamento rápido de pacientes e atendimentos.`
              : 'Acompanhamento rápido de pacientes e atendimentos.'}
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <Link
            to="/dentista/perfil"
            className="btn-secondary min-h-[44px] px-3.5 text-xs sm:text-sm"
          >
            <UserRound className="h-4 w-4" aria-hidden="true" />
            Meu Perfil
          </Link>
          <button
            type="button"
            onClick={() => navigate('/dentista/agenda', { state: { abrirFormulario: true } })}
            className="btn-primary min-h-[44px] px-4 text-xs sm:text-sm"
          >
            <CalendarPlus className="h-4 w-4" aria-hidden="true" />
            Nova Consulta
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {indicadores.map((item) => (
          <div key={item.rotulo} className={`ui-card border-t-4 p-4 ${item.borda}`}>
            <span className="text-[11px] font-semibold text-textoSuave">{item.rotulo}</span>
            <p className={`mt-0.5 text-2xl font-bold ${item.corValor}`}>{item.valor}</p>
            <span className={`text-[11px] font-semibold ${item.corLegenda}`}>{item.legenda}</span>
          </div>
        ))}
      </div>

      <section className="ui-card space-y-3 p-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-tinta">Próximos Atendimentos</h2>
          <Link
            to="/dentista/agenda"
            className="flex min-h-[44px] items-center gap-1 text-xs font-bold text-institucional hover:underline"
          >
            Ver agenda completa
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        {resumo.proximosAtendimentos.length === 0 ? (
          <EstadoVazio
            descricao="Nenhum atendimento próximo na agenda."
            acao={
              <button
                type="button"
                onClick={() => navigate('/dentista/agenda', { state: { abrirFormulario: true } })}
                className="btn-primary mt-1 min-h-[44px] text-xs"
              >
                Agendar consulta
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
            {resumo.proximosAtendimentos.slice(0, 3).map((agendamento) => (
              <CartaoAgendamento key={agendamento.id} agendamento={agendamento} compacto />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
