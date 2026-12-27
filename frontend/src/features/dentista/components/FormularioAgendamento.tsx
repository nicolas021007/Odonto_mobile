import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useToast } from '../../../components/ui/ToastContexto';
import { useCriarAgendamentoDentista } from '../../../hooks/useDadosDentista';
import {
  agendamentoDentistaSchema,
  HORARIOS_AGENDA,
  type AgendamentoDentistaFormulario,
} from '../../../schemas/dentista/dentistaSchema';
import type { ErroApi } from '../../../services/api/clienteHttp';
import type { PacienteDentista } from '../../../types/dentista';
import type { Procedimento } from '../../../types/procedimento';
import { hojeEmMaceio } from '../../../utils/formatacao';
import { CampoErro } from './CampoErro';

type Props = {
  pacientes: PacienteDentista[];
  procedimentos: Procedimento[];
  aoCancelar: () => void;
  aoConcluir: () => void;
};

export function FormularioAgendamento({ pacientes, procedimentos, aoCancelar, aoConcluir }: Props) {
  const { mostrarToast } = useToast();
  const criar = useCriarAgendamentoDentista();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<AgendamentoDentistaFormulario>({
    resolver: zodResolver(agendamentoDentistaSchema),
    defaultValues: {
      pacienteId: pacientes[0]?.id ?? '',
      procedimentoId: procedimentos[0]?.id ?? '',
      data: hojeEmMaceio(),
      horario: '',
      observacoes: '',
    },
  });

  const aoSalvar = handleSubmit(async (dados) => {
    try {
      await criar.mutateAsync(dados);
      mostrarToast('Consulta agendada na agenda.');
      aoConcluir();
    } catch (erro) {
      const api = erro as ErroApi;
      if (api.status === 409) {
        mostrarToast('Horário já ocupado. Escolha outro horário ou procedimento.', 'erro');
        return;
      }
      mostrarToast(
        api.campos?.[0]?.mensagem || api.mensagem || 'Não foi possível agendar.',
        'erro',
      );
    }
  });

  return (
    <section
      className="ui-card mx-auto space-y-4 p-5 sm:p-6 lg:max-w-4xl"
      aria-label="Agendar consulta"
    >
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-base font-bold text-tinta">Agendar Consulta na Clínica</h1>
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
              htmlFor="agenda-paciente"
              className="mb-1 block text-xs font-semibold text-tinta"
            >
              Paciente
            </label>
            <select id="agenda-paciente" className="field-input" {...register('pacienteId')}>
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
              htmlFor="agenda-procedimento"
              className="mb-1 block text-xs font-semibold text-tinta"
            >
              Procedimento
            </label>
            <select
              id="agenda-procedimento"
              className="field-input"
              {...register('procedimentoId')}
            >
              {procedimentos.map((procedimento) => (
                <option key={procedimento.id} value={procedimento.id}>
                  {procedimento.titulo} ({procedimento.duracaoMinutos} min)
                </option>
              ))}
            </select>
            <CampoErro mensagem={errors.procedimentoId?.message} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="agenda-data" className="mb-1 block text-xs font-semibold text-tinta">
              Data
            </label>
            <input
              id="agenda-data"
              type="date"
              min={hojeEmMaceio()}
              className="field-input"
              {...register('data')}
            />
            <CampoErro mensagem={errors.data?.message} />
          </div>
          <div>
            <label htmlFor="agenda-horario" className="mb-1 block text-xs font-semibold text-tinta">
              Horário
            </label>
            <select id="agenda-horario" className="field-input" {...register('horario')}>
              <option value="">Selecione</option>
              {HORARIOS_AGENDA.map((horario) => (
                <option key={horario} value={horario}>
                  {horario}
                </option>
              ))}
            </select>
            <CampoErro mensagem={errors.horario?.message} />
          </div>
        </div>

        <div>
          <label
            htmlFor="agenda-observacoes"
            className="mb-1 block text-xs font-semibold text-tinta"
          >
            Observações do atendimento (opcional)
          </label>
          <textarea
            id="agenda-observacoes"
            rows={2}
            className="field-input min-h-[76px]"
            placeholder="Observações do atendimento..."
            {...register('observacoes')}
          />
          <CampoErro mensagem={errors.observacoes?.message} />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary mx-auto w-full text-sm sm:max-w-sm"
        >
          Confirmar na Agenda
        </button>
      </form>
    </section>
  );
}
