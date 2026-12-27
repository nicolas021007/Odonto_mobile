import { useState } from 'react';
import { Pencil } from 'lucide-react';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { FormularioPerfilDentista } from '../../features/dentista/components/FormularioPerfilDentista';
import { usePerfilDentista } from '../../hooks/useDadosDentista';
import { iniciais } from '../../utils/formatacao';

export function PerfilDentistaPage() {
  const [editando, setEditando] = useState(false);
  const perfilQuery = usePerfilDentista();

  if (perfilQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando o perfil profissional..." />;
  }

  if (perfilQuery.isError || !perfilQuery.data) {
    return (
      <EstadoErro
        mensagem="Não foi possível carregar o perfil profissional."
        aoTentarNovamente={() => void perfilQuery.refetch()}
      />
    );
  }

  const perfil = perfilQuery.data;

  if (editando) {
    return (
      <FormularioPerfilDentista
        perfil={perfil}
        aoCancelar={() => setEditando(false)}
        aoConcluir={() => setEditando(false)}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="ui-card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-institucional text-xl font-bold text-white">
            {iniciais(perfil.nome)}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-base font-bold text-tinta sm:text-lg">{perfil.nome}</h1>
              <span className="rounded-lg border border-[#C6DEC9] bg-suave px-2.5 py-0.5 font-mono text-xs font-bold text-institucional">
                {perfil.cro}
              </span>
            </div>
            <p className="mt-0.5 text-xs font-semibold text-institucional">
              {perfil.nomeExibicao} • {perfil.especialidade}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setEditando(true)}
          className="btn-primary min-h-[44px] shrink-0 px-4 text-xs sm:text-sm"
        >
          <Pencil className="h-4 w-4" aria-hidden="true" />
          Editar Dados
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <div className="ui-card space-y-1 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-textoSuave">
            Nome Completo
          </span>
          <p className="text-sm font-bold text-tinta">{perfil.nome}</p>
        </div>

        <div className="ui-card space-y-1 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-textoSuave">
            Registro Profissional (CRO)
          </span>
          <p className="font-mono text-sm font-bold text-institucional">{perfil.cro}</p>
        </div>

        <div className="ui-card space-y-1 p-4 sm:col-span-2 lg:col-span-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-textoSuave">
            Especialidade(s)
          </span>
          <p className="text-sm font-semibold text-tinta">{perfil.especialidade}</p>
        </div>

        <div className="ui-card space-y-1 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-textoSuave">
            Consultório
          </span>
          <p className="text-sm font-bold text-institucional">{perfil.clinicaNome}</p>
          <p className="text-xs text-textoSuave">{perfil.endereco}</p>
        </div>

        <div className="ui-card space-y-1 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-textoSuave">
            Contato & E-mail
          </span>
          <p className="text-sm font-semibold text-tinta">{perfil.telefone}</p>
          <p className="text-xs text-textoSuave">{perfil.email}</p>
        </div>

        <div className="ui-card space-y-1 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-textoSuave">
            Horário de Atendimento
          </span>
          <p className="text-sm font-semibold text-tinta">{perfil.horarioFuncionamento}</p>
        </div>

        <div className="ui-card space-y-1 p-4">
          <span className="text-[11px] font-bold uppercase tracking-wider text-textoSuave">
            Duração Padrão da Consulta
          </span>
          <p className="font-mono text-sm font-bold text-institucional">
            {perfil.duracaoPadraoMinutos} min
          </p>
        </div>
      </div>
    </div>
  );
}
