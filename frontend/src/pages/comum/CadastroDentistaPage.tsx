import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMelo } from '../../components/marca/LogoMelo';
import { useToast } from '../../components/ui/ToastContexto';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import {
  cadastroDentistaSchema,
  type CadastroDentistaFormulario,
} from '../../schemas/autenticacao/autenticacaoSchema';

export function CadastroDentistaPage() {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const { cadastrarDentista } = useAutenticacao();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CadastroDentistaFormulario>({
    resolver: zodResolver(cadastroDentistaSchema),
    defaultValues: {
      nome: '',
      nomeExibicao: '',
      cro: '',
      especialidade: '',
      email: '',
      senha: '',
    },
  });

  const aoEnviar = handleSubmit(async (dados) => {
    try {
      await cadastrarDentista.mutateAsync(dados);
      mostrarToast('Conta profissional criada com sucesso!');
      navigate('/dentista', { replace: true });
    } catch {
      mostrarToast('Não foi possível criar a conta. Verifique os dados informados.', 'erro');
    }
  });

  return (
    <main className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10 sm:max-w-2xl lg:max-w-3xl lg:py-14">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <LogoMelo className="h-auto w-52" />
          <div>
            <h1 className="font-titulo text-2xl font-bold text-tinta">Criar conta de dentista</h1>
            <p className="mt-2 text-sm text-tinta/70">
              Cadastre seu perfil profissional para acessar o painel da clínica.
            </p>
          </div>
        </div>

        <form
          onSubmit={aoEnviar}
          noValidate
          className="space-y-4 rounded-3xl border border-institucional/10 bg-superficie p-5 shadow-suave sm:p-6"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="nome" className="mb-1.5 block text-sm font-semibold text-tinta">
                Nome completo
              </label>
              <input
                id="nome"
                type="text"
                autoComplete="name"
                placeholder="Ex.: Ana Souza"
                aria-invalid={Boolean(errors.nome)}
                aria-describedby={errors.nome ? 'nome-erro' : undefined}
                className="h-12 w-full rounded-xl border border-tinta/20 bg-fundo px-4 text-base text-tinta placeholder:text-tinta/40 focus:border-institucional"
                {...register('nome')}
              />
              {errors.nome && (
                <p id="nome-erro" className="mt-1.5 text-sm text-red-700">
                  {errors.nome.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="nomeExibicao" className="mb-1.5 block text-sm font-semibold text-tinta">
                Nome de exibição
              </label>
              <input
                id="nomeExibicao"
                type="text"
                placeholder="Ex.: Dra. Ana"
                aria-invalid={Boolean(errors.nomeExibicao)}
                aria-describedby={errors.nomeExibicao ? 'nomeExibicao-erro' : undefined}
                className="h-12 w-full rounded-xl border border-tinta/20 bg-fundo px-4 text-base text-tinta placeholder:text-tinta/40 focus:border-institucional"
                {...register('nomeExibicao')}
              />
              {errors.nomeExibicao && (
                <p id="nomeExibicao-erro" className="mt-1.5 text-sm text-red-700">
                  {errors.nomeExibicao.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="cro" className="mb-1.5 block text-sm font-semibold text-tinta">
                CRO
              </label>
              <input
                id="cro"
                type="text"
                placeholder="Ex.: CRO-SE 1234"
                aria-invalid={Boolean(errors.cro)}
                aria-describedby={errors.cro ? 'cro-erro' : undefined}
                className="h-12 w-full rounded-xl border border-tinta/20 bg-fundo px-4 text-base text-tinta placeholder:text-tinta/40 focus:border-institucional"
                {...register('cro')}
              />
              {errors.cro && (
                <p id="cro-erro" className="mt-1.5 text-sm text-red-700">
                  {errors.cro.message}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="especialidade" className="mb-1.5 block text-sm font-semibold text-tinta">
                Especialidade
              </label>
              <input
                id="especialidade"
                type="text"
                placeholder="Ex.: Odontologia geral"
                aria-invalid={Boolean(errors.especialidade)}
                aria-describedby={errors.especialidade ? 'especialidade-erro' : undefined}
                className="h-12 w-full rounded-xl border border-tinta/20 bg-fundo px-4 text-base text-tinta placeholder:text-tinta/40 focus:border-institucional"
                {...register('especialidade')}
              />
              {errors.especialidade && (
                <p id="especialidade-erro" className="mt-1.5 text-sm text-red-700">
                  {errors.especialidade.message}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold text-tinta">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="voce@exemplo.com"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'email-erro' : undefined}
              className="h-12 w-full rounded-xl border border-tinta/20 bg-fundo px-4 text-base text-tinta placeholder:text-tinta/40 focus:border-institucional"
              {...register('email')}
            />
            {errors.email && (
              <p id="email-erro" className="mt-1.5 text-sm text-red-700">
                {errors.email.message}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="senha" className="mb-1.5 block text-sm font-semibold text-tinta">
              Senha
            </label>
            <div className="relative">
              <input
                id="senha"
                type={mostrarSenha ? 'text' : 'password'}
                autoComplete="new-password"
                placeholder="Mínimo 8 caracteres"
                aria-invalid={Boolean(errors.senha)}
                aria-describedby={errors.senha ? 'senha-erro' : 'senha-dica'}
                className="h-12 w-full rounded-xl border border-tinta/20 bg-fundo pl-4 pr-12 text-base text-tinta placeholder:text-tinta/40 focus:border-institucional"
                {...register('senha')}
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((atual) => !atual)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-0.5 top-0.5 flex h-11 w-11 items-center justify-center rounded-lg text-tinta/60 hover:bg-suave"
              >
                {mostrarSenha ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.senha ? (
              <p id="senha-erro" className="mt-1.5 text-sm text-red-700">
                {errors.senha.message}
              </p>
            ) : (
              <p id="senha-dica" className="mt-1.5 text-xs text-tinta/60">
                Entre 8 e 64 caracteres.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-institucional text-base font-semibold text-white transition hover:bg-institucional/90 disabled:opacity-60"
          >
            {isSubmitting ? 'Criando conta...' : 'Criar conta profissional'}
            {!isSubmitting && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-2 text-center text-sm">
          <Link
            to="/entrar-dentista"
            className="min-h-11 py-2 font-semibold text-institucional underline"
          >
            Já tenho conta? Entrar
          </Link>
          <Link to="/" className="min-h-11 py-2 text-tinta/60">
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
