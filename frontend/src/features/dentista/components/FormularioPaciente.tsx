import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useToast } from '../../../components/ui/ToastContexto';
import { useCriarPacienteDentista } from '../../../hooks/useDadosDentista';
import {
  pacienteDentistaSchema,
  type PacienteDentistaFormulario,
} from '../../../schemas/dentista/dentistaSchema';
import type { ErroApi } from '../../../services/api/clienteHttp';
import { CampoErro } from './CampoErro';

type Props = {
  aoCancelar: () => void;
  aoConcluir: () => void;
};

export function FormularioPaciente({ aoCancelar, aoConcluir }: Props) {
  const { mostrarToast } = useToast();
  const criar = useCriarPacienteDentista();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PacienteDentistaFormulario>({
    resolver: zodResolver(pacienteDentistaSchema),
    defaultValues: {
      nome: '',
      telefone: '',
      dataNascimento: '',
      alergias: '',
      observacoesClinicas: '',
    },
  });

  const aoSalvar = handleSubmit(async (dados) => {
    try {
      await criar.mutateAsync(dados);
      mostrarToast('Paciente cadastrado com sucesso.');
      aoConcluir();
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(
        api.campos?.[0]?.mensagem || api.mensagem || 'Não foi possível cadastrar.',
        'erro',
      );
    }
  });

  return (
    <section
      className="ui-card mx-auto space-y-4 p-5 sm:p-6 lg:max-w-4xl"
      aria-label="Cadastrar novo paciente"
    >
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-base font-bold text-tinta">Cadastrar Novo Paciente</h1>
        <button
          type="button"
          onClick={aoCancelar}
          className="flex min-h-[44px] items-center px-2 text-xs font-bold text-textoSuave hover:text-tinta"
        >
          Cancelar
        </button>
      </div>

      <form onSubmit={aoSalvar} noValidate className="space-y-3">
        <div>
          <label htmlFor="paciente-nome" className="mb-1 block text-xs font-semibold text-tinta">
            Nome completo
          </label>
          <input
            id="paciente-nome"
            type="text"
            placeholder="Nome completo"
            className="field-input"
            {...register('nome')}
          />
          <CampoErro mensagem={errors.nome?.message} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="paciente-telefone"
              className="mb-1 block text-xs font-semibold text-tinta"
            >
              Telefone / WhatsApp
            </label>
            <input
              id="paciente-telefone"
              type="tel"
              placeholder="(79) 99999-0000"
              className="field-input"
              {...register('telefone')}
            />
            <CampoErro mensagem={errors.telefone?.message} />
          </div>
          <div>
            <label
              htmlFor="paciente-nascimento"
              className="mb-1 block text-xs font-semibold text-tinta"
            >
              Data de nascimento
            </label>
            <input
              id="paciente-nascimento"
              type="date"
              className="field-input"
              {...register('dataNascimento')}
            />
            <CampoErro mensagem={errors.dataNascimento?.message} />
          </div>
        </div>

        <div>
          <label
            htmlFor="paciente-alergias"
            className="mb-1 block text-xs font-semibold text-tinta"
          >
            Alergias ou restrições
          </label>
          <input
            id="paciente-alergias"
            type="text"
            placeholder="Ex.: Sem alergia"
            className="field-input"
            {...register('alergias')}
          />
          <CampoErro mensagem={errors.alergias?.message} />
        </div>

        <div>
          <label
            htmlFor="paciente-observacoes"
            className="mb-1 block text-xs font-semibold text-tinta"
          >
            Observações clínicas e preferências (opcional)
          </label>
          <textarea
            id="paciente-observacoes"
            rows={2}
            className="field-input min-h-[76px]"
            placeholder="Observações clínicas e preferências..."
            {...register('observacoesClinicas')}
          />
          <CampoErro mensagem={errors.observacoesClinicas?.message} />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="btn-primary mx-auto w-full text-sm sm:max-w-sm"
        >
          Salvar Paciente
        </button>
      </form>
    </section>
  );
}
