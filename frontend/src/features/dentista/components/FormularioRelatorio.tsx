import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useToast } from '../../../components/ui/ToastContexto';
import { useCriarRelatorioDentista } from '../../../hooks/useDadosDentista';
import {
  relatorioDentistaSchema,
  type RelatorioDentistaFormulario,
} from '../../../schemas/dentista/dentistaSchema';
import type { ErroApi } from '../../../services/api/clienteHttp';
import type { PacienteDentista } from '../../../types/dentista';
import { CampoErro } from './CampoErro';

type Props = {
  pacientes: PacienteDentista[];
  aoCancelar: () => void;
  aoConcluir: () => void;
};

export function FormularioRelatorio({ pacientes, aoCancelar, aoConcluir }: Props) {
  const { mostrarToast } = useToast();
  const criar = useCriarRelatorioDentista();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RelatorioDentistaFormulario>({
    resolver: zodResolver(relatorioDentistaSchema),
    defaultValues: {
      pacienteId: pacientes[0]?.id ?? '',
      titulo: '',
      resumo: '',
    },
  });

  const aoSalvar = handleSubmit(async (dados) => {
    try {
      await criar.mutateAsync(dados);
      mostrarToast('Relatório salvo no histórico de atendimentos.');
      aoConcluir();
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(api.campos?.[0]?.mensagem || api.mensagem || 'Não foi possível salvar.', 'erro');
    }
  });

  return (
    <section
      className="ui-card mx-auto space-y-4 p-5 sm:p-6 lg:max-w-4xl"
      aria-label="Novo relatório de atendimento"
    >
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-base font-bold text-tinta">Novo Relatório de Atendimento</h1>
        <button
          type="button"
          onClick={aoCancelar}
          className="flex min-h-[44px] items-center px-2 text-xs font-bold text-textoSuave hover:text-tinta"
        >
          Cancelar
        </button>
      </div>

      <form onSubmit={aoSalvar} noValidate className="space-y-3">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="relatorio-paciente"
              className="mb-1 block text-xs font-semibold text-tinta"
            >
              Paciente
            </label>
            <select id="relatorio-paciente" className="field-input" {...register('pacienteId')}>
              {pacientes.length === 0 && <option value="">Nenhum paciente cadastrado</option>}
              {pacientes.map((paciente) => (
                <option key={paciente.id} value={paciente.id}>
                  {paciente.nome}
                </option>
              ))}
            </select>
            <CampoErro mensagem={errors.pacienteId?.message} />
          </div>

          <div>
            <label
              htmlFor="relatorio-titulo"
              className="mb-1 block text-xs font-semibold text-tinta"
            >
              Título
            </label>
            <input
              id="relatorio-titulo"
              type="text"
              placeholder="Ex.: Profilaxia & Orientação"
              className="field-input"
              {...register('titulo')}
            />
            <CampoErro mensagem={errors.titulo?.message} />
          </div>
        </div>

        <div>
          <label htmlFor="relatorio-resumo" className="mb-1 block text-xs font-semibold text-tinta">
            Resumo clínico
          </label>
          <textarea
            id="relatorio-resumo"
            rows={4}
            className="field-input min-h-[104px]"
            placeholder="Resumo clínico do procedimento e recomendações..."
            {...register('resumo')}
          />
          <CampoErro mensagem={errors.resumo?.message} />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary mx-auto w-full text-sm sm:max-w-sm"
        >
          Salvar Relatório
        </button>
      </form>
    </section>
  );
}
