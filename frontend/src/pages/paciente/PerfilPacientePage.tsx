import { zodResolver } from '@hookform/resolvers/zod';
import { FileText, HeartHandshake, Phone, Save } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { useToast } from '../../components/ui/ToastContexto';
import { useAgendamentos, useAtualizarPreferencia } from '../../hooks/useDadosPaciente';
import {
  preferenciaConfortoSchema,
  type PreferenciaConfortoFormulario,
} from '../../schemas/paciente/pacienteSchema';
import type { ErroApi } from '../../services/api/clienteHttp';
import type { Paciente } from '../../types/paciente';
import {
  formatarDataHora,
  formatarDataLocal,
  iniciais,
  rotuloStatus,
} from '../../utils/formatacao';
import { useOutletContext } from 'react-router-dom';

export function PerfilPacientePage() {
  const paciente = useOutletContext<Paciente>();
  const agendamentosQuery = useAgendamentos();
  const atualizarPreferencia = useAtualizarPreferencia();
  const { mostrarToast } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PreferenciaConfortoFormulario>({
    resolver: zodResolver(preferenciaConfortoSchema),
    defaultValues: { preferencia: paciente.preferenciaConforto ?? '' },
  });

  const aoSalvar = handleSubmit(async ({ preferencia }) => {
    try {
      await atualizarPreferencia.mutateAsync(preferencia);
      mostrarToast('Preferência Salva: sua observação de conforto foi atualizada.');
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(api?.mensagem ?? 'Não foi possível salvar sua preferência.', 'erro');
    }
  });

  const historico = agendamentosQuery.data ?? [];

  return (
    <div className="space-y-4">
      <div className="ui-card flex items-center gap-3.5 p-5">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-institucional text-lg font-bold text-white">
          {iniciais(paciente.nome)}
        </div>
        <div className="min-w-0">
          <h1 className="text-base font-bold text-tinta sm:text-lg">{paciente.nome}</h1>
          <p className="truncate text-xs text-textoSuave">{paciente.email}</p>
          <p className="flex items-center gap-1 text-xs text-textoSuave">
            <Phone className="h-3 w-3" aria-hidden="true" />
            {paciente.telefone}
          </p>
        </div>
      </div>

      <form
        onSubmit={aoSalvar}
        noValidate
        className="ui-card space-y-2.5 p-4 lg:flex lg:items-end lg:gap-3"
      >
        <div className="space-y-2.5 lg:flex-1">
          <label
            htmlFor="preferencia"
            className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-institucional"
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" />
            Preferência de Conforto na Consulta
          </label>
          <input
            id="preferencia"
            type="text"
            placeholder="Ex.: ambiente calmo, sem música, explicar cada etapa"
            className="field-input"
            aria-invalid={Boolean(errors.preferencia)}
            {...register('preferencia')}
          />
          {errors.preferencia && (
            <p className="text-xs text-red-700">{errors.preferencia.message}</p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting || atualizarPreferencia.isPending}
          className="btn-primary w-full text-xs sm:text-sm lg:w-auto lg:shrink-0"
        >
          <Save className="h-4 w-4" aria-hidden="true" />
          Salvar preferência
        </button>
      </form>

      <section className="space-y-2.5">
        <h2 className="text-sm font-bold text-tinta">Histórico de Consultas</h2>
        {agendamentosQuery.isLoading && <EstadoCarregamento mensagem="Carregando histórico..." />}
        {agendamentosQuery.isError && (
          <EstadoErro aoTentarNovamente={() => void agendamentosQuery.refetch()} />
        )}
        {agendamentosQuery.isSuccess && historico.length === 0 && (
          <EstadoVazio descricao="Você ainda não possui consultas registradas." />
        )}
        <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
          {historico.map((item) => (
            <div
              key={item.id}
              className="ui-card flex items-center justify-between gap-2 p-4 text-xs sm:text-sm"
            >
              <div>
                <p className="font-bold text-tinta">{item.procedimentoTitulo}</p>
                <p className="text-xs text-textoSuave">
                  {formatarDataHora(item.dataHoraInicio)} • {item.profissionalNomeExibicao}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  item.status === 'PROXIMA'
                    ? 'bg-suave text-institucional'
                    : 'bg-fundo text-textoSuave'
                }`}
              >
                {rotuloStatus(item.status)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {paciente.relatorios.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="flex items-center gap-1.5 text-sm font-bold text-tinta">
            <FileText className="h-4 w-4 text-institucional" aria-hidden="true" />
            Relatórios Clínicos
          </h2>
          <div className="grid grid-cols-1 gap-2.5 lg:grid-cols-2">
            {paciente.relatorios.map((relatorio) => (
              <div key={relatorio.id} className="ui-card space-y-1 p-4 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-bold text-tinta">{relatorio.titulo}</p>
                  <span className="font-mono text-[11px] text-textoSuave">
                    {formatarDataLocal(relatorio.dataRelatorio)}
                  </span>
                </div>
                <p className="text-xs text-textoSuave">{relatorio.profissionalNome}</p>
                <p className="text-xs leading-relaxed text-tinta/85">{relatorio.resumo}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
