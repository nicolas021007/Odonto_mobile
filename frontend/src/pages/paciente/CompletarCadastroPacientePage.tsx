import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMelo } from '../../components/marca/LogoMelo';
import { useToast } from '../../components/ui/ToastContexto';
import { useCadastrarPaciente } from '../../hooks/useDadosPaciente';
import {
  cadastroPacienteSchema,
  formatarCpf,
  type CadastroPacienteFormulario,
} from '../../schemas/paciente/pacienteSchema';
import type { ErroApi } from '../../services/api/clienteHttp';

export function CompletarCadastroPacientePage() {
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const cadastrar = useCadastrarPaciente();

  const {
    register,
    handleSubmit,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CadastroPacienteFormulario>({
    resolver: zodResolver(cadastroPacienteSchema),
    defaultValues: {
      nome: '',
      cpf: '',
      telefone: '',
      dataNascimento: '',
      primeiraConsulta: true,
      preferenciaConforto: '',
      alergias: '',
    },
  });

  const aoEnviar = handleSubmit(async (dados) => {
    try {
      await cadastrar.mutateAsync({
        ...dados,
        preferenciaConforto: dados.preferenciaConforto || undefined,
        alergias: dados.alergias || undefined,
      });
      mostrarToast('Cadastro concluído! Bem-vindo à Melo Odontologia.');
      navigate('/paciente', { replace: true });
    } catch (erro) {
      const api = erro as ErroApi;
      if (api?.campos?.length) {
        for (const campo of api.campos) {
          setError(campo.campo as keyof CadastroPacienteFormulario, {
            type: 'server',
            message: campo.mensagem,
          });
        }
      }
      mostrarToast(api?.mensagem ?? 'Não foi possível concluir o cadastro.', 'erro');
    }
  });

  return (
    <main className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-4 px-4 py-6 sm:max-w-2xl lg:max-w-3xl lg:px-8 lg:py-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex min-h-11 items-center text-xs font-bold text-institucional">
            <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
            Voltar
          </Link>
          <LogoMelo className="h-8 w-auto" />
        </div>

        <div className="space-y-1">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-institucional">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            Último passo
          </span>
          <h1 className="text-xl font-bold text-tinta">Complete seu cadastro</h1>
          <p className="text-xs leading-relaxed text-textoSuave">
            Precisamos dessas informações para personalizar seu acolhimento e agendar suas
            consultas.
          </p>
        </div>

        <form onSubmit={aoEnviar} noValidate className="ui-card space-y-3.5 p-5">
          <div>
            <label htmlFor="nome" className="mb-1.5 block text-xs font-bold text-institucional">
              Nome completo
            </label>
            <input
              id="nome"
              autoComplete="name"
              className="field-input"
              aria-invalid={Boolean(errors.nome)}
              {...register('nome')}
            />
            {errors.nome && <p className="mt-1 text-xs text-red-700">{errors.nome.message}</p>}
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label htmlFor="cpf" className="mb-1.5 block text-xs font-bold text-institucional">
                CPF
              </label>
              <input
                id="cpf"
                inputMode="numeric"
                placeholder="000.000.000-00"
                className="field-input"
                aria-invalid={Boolean(errors.cpf)}
                {...register('cpf', {
                  onChange: (evento) => setValue('cpf', formatarCpf(evento.target.value)),
                })}
              />
              {errors.cpf && <p className="mt-1 text-xs text-red-700">{errors.cpf.message}</p>}
            </div>

            <div>
              <label
                htmlFor="telefone"
                className="mb-1.5 block text-xs font-bold text-institucional"
              >
                Telefone
              </label>
              <input
                id="telefone"
                type="tel"
                autoComplete="tel"
                placeholder="(79) 99999-9999"
                className="field-input"
                aria-invalid={Boolean(errors.telefone)}
                {...register('telefone')}
              />
              {errors.telefone && (
                <p className="mt-1 text-xs text-red-700">{errors.telefone.message}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="dataNascimento"
              className="mb-1.5 block text-xs font-bold text-institucional"
            >
              Data de nascimento
            </label>
            <input
              id="dataNascimento"
              type="date"
              className="field-input"
              aria-invalid={Boolean(errors.dataNascimento)}
              {...register('dataNascimento')}
            />
            {errors.dataNascimento && (
              <p className="mt-1 text-xs text-red-700">{errors.dataNascimento.message}</p>
            )}
          </div>

          <label className="flex min-h-11 items-center gap-2.5 text-xs font-medium text-tinta">
            <input
              type="checkbox"
              className="h-5 w-5 accent-institucional"
              {...register('primeiraConsulta')}
            />
            Esta é minha primeira consulta na Melo Odontologia
          </label>

          <div>
            <label
              htmlFor="preferenciaConforto"
              className="mb-1.5 block text-xs font-bold text-institucional"
            >
              Preferência de conforto (opcional)
            </label>
            <input
              id="preferenciaConforto"
              placeholder="Ex.: ambiente calmo, sem música, explicitar cada etapa"
              className="field-input"
              aria-invalid={Boolean(errors.preferenciaConforto)}
              {...register('preferenciaConforto')}
            />
            {errors.preferenciaConforto && (
              <p className="mt-1 text-xs text-red-700">{errors.preferenciaConforto.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="alergias" className="mb-1.5 block text-xs font-bold text-institucional">
              Alergias ou cuidados especiais (opcional)
            </label>
            <textarea
              id="alergias"
              rows={2}
              placeholder="Ex.: alergia a anestésico, sensibilidade a látex"
              className="field-input"
              aria-invalid={Boolean(errors.alergias)}
              {...register('alergias')}
            />
            {errors.alergias && (
              <p className="mt-1 text-xs text-red-700">{errors.alergias.message}</p>
            )}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-primary w-full text-sm">
            {isSubmitting ? 'Salvando cadastro...' : 'Concluir cadastro'}
          </button>
        </form>
      </div>
    </main>
  );
}
