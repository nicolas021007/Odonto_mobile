import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useToast } from '../../../components/ui/ToastContexto';
import { useAtualizarPerfilDentista } from '../../../hooks/useDadosDentista';
import {
  DURACOES_PADRAO,
  perfilProfissionalSchema,
  type PerfilProfissionalFormulario,
} from '../../../schemas/dentista/dentistaSchema';
import type { ErroApi } from '../../../services/api/clienteHttp';
import type { EdicaoPerfilProfissional, PerfilProfissional } from '../../../types/dentista';
import { CampoErro } from './CampoErro';

type Props = {
  perfil: PerfilProfissional;
  aoCancelar: () => void;
  aoConcluir: () => void;
};

export function FormularioPerfilDentista({ perfil, aoCancelar, aoConcluir }: Props) {
  const { mostrarToast } = useToast();
  const atualizar = useAtualizarPerfilDentista();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<PerfilProfissionalFormulario>({
    resolver: zodResolver(perfilProfissionalSchema),
    defaultValues: {
      nome: perfil.nome,
      nomeExibicao: perfil.nomeExibicao,
      cro: perfil.cro,
      especialidade: perfil.especialidade,
      abordagem: perfil.abordagem ?? '',
      clinicaNome: perfil.clinicaNome,
      endereco: perfil.endereco,
      horarioFuncionamento: perfil.horarioFuncionamento,
      telefone: perfil.telefone,
      email: perfil.email,
      duracaoPadraoMinutos: perfil.duracaoPadraoMinutos,
    },
  });

  const aoSalvar = handleSubmit(async (dados: EdicaoPerfilProfissional) => {
    try {
      await atualizar.mutateAsync(dados);
      mostrarToast('Dados profissionais atualizados.');
      aoConcluir();
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(api.campos?.[0]?.mensagem || api.mensagem || 'Não foi possível salvar.', 'erro');
    }
  });

  return (
    <section
      className="ui-card mx-auto space-y-3.5 p-5 sm:p-6 lg:max-w-4xl"
      aria-label="Editar dados profissionais"
    >
      <div className="flex items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-institucional">
            Perfil do Profissional
          </span>
          <h1 className="text-lg font-bold text-tinta">Editar Dados Profissionais</h1>
        </div>
        <button
          type="button"
          onClick={aoCancelar}
          className="btn-secondary min-h-[44px] px-3.5 text-xs"
        >
          Cancelar
        </button>
      </div>

      <form onSubmit={aoSalvar} noValidate className="space-y-3.5">
        <input type="hidden" {...register('abordagem')} />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-nome" className="mb-1 block text-xs font-semibold text-tinta">
              Nome Completo
            </label>
            <input id="prof-nome" type="text" className="field-input" {...register('nome')} />
            <CampoErro mensagem={errors.nome?.message} />
          </div>
          <div>
            <label htmlFor="prof-exibicao" className="mb-1 block text-xs font-semibold text-tinta">
              Nome de Exibição / Atendimento
            </label>
            <input
              id="prof-exibicao"
              type="text"
              className="field-input"
              {...register('nomeExibicao')}
            />
            <CampoErro mensagem={errors.nomeExibicao?.message} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-cro" className="mb-1 block text-xs font-semibold text-tinta">
              Registro CRO
            </label>
            <input id="prof-cro" type="text" className="field-input" {...register('cro')} />
            <CampoErro mensagem={errors.cro?.message} />
          </div>
          <div>
            <label htmlFor="prof-duracao" className="mb-1 block text-xs font-semibold text-tinta">
              Duração Padrão da Consulta
            </label>
            <select id="prof-duracao" className="field-input" {...register('duracaoPadraoMinutos')}>
              {DURACOES_PADRAO.map((minutos) => (
                <option key={minutos} value={minutos}>
                  {minutos} min
                </option>
              ))}
            </select>
            <CampoErro mensagem={errors.duracaoPadraoMinutos?.message} />
          </div>
        </div>

        <div>
          <label
            htmlFor="prof-especialidade"
            className="mb-1 block text-xs font-semibold text-tinta"
          >
            Especialidade(s)
          </label>
          <input
            id="prof-especialidade"
            type="text"
            className="field-input"
            {...register('especialidade')}
          />
          <CampoErro mensagem={errors.especialidade?.message} />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-clinica" className="mb-1 block text-xs font-semibold text-tinta">
              Nome do Consultório
            </label>
            <input
              id="prof-clinica"
              type="text"
              className="field-input"
              {...register('clinicaNome')}
            />
            <CampoErro mensagem={errors.clinicaNome?.message} />
          </div>
          <div>
            <label htmlFor="prof-endereco" className="mb-1 block text-xs font-semibold text-tinta">
              Endereço do Consultório
            </label>
            <input
              id="prof-endereco"
              type="text"
              className="field-input"
              {...register('endereco')}
            />
            <CampoErro mensagem={errors.endereco?.message} />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-telefone" className="mb-1 block text-xs font-semibold text-tinta">
              Telefone / Contato
            </label>
            <input
              id="prof-telefone"
              type="tel"
              className="field-input"
              {...register('telefone')}
            />
            <CampoErro mensagem={errors.telefone?.message} />
          </div>
          <div>
            <label htmlFor="prof-email" className="mb-1 block text-xs font-semibold text-tinta">
              E-mail
            </label>
            <input id="prof-email" type="email" className="field-input" {...register('email')} />
            <CampoErro mensagem={errors.email?.message} />
          </div>
        </div>

        <div>
          <label htmlFor="prof-horario" className="mb-1 block text-xs font-semibold text-tinta">
            Horário de Atendimento
          </label>
          <input
            id="prof-horario"
            type="text"
            className="field-input"
            {...register('horarioFuncionamento')}
          />
          <CampoErro mensagem={errors.horarioFuncionamento?.message} />
        </div>

        <button type="submit" disabled={isSubmitting} className="btn-primary w-full text-sm">
          Salvar Alterações do Perfil
        </button>
      </form>
    </section>
  );
}
