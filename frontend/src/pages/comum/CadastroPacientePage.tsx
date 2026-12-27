import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { LogoMelo } from '../../components/marca/LogoMelo';
import { useToast } from '../../components/ui/ToastContexto';
import { useAutenticacao } from '../../hooks/useAutenticacao';
import {
  cadastroSchema,
  type CadastroFormulario,
} from '../../schemas/autenticacao/autenticacaoSchema';

export function CadastroPacientePage() {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const { cadastrar } = useAutenticacao();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CadastroFormulario>({
    resolver: zodResolver(cadastroSchema),
    defaultValues: { email: '', senha: '' },
  });

  const aoEnviar = handleSubmit(async (dados) => {
    try {
      await cadastrar.mutateAsync(dados);
      mostrarToast('Conta criada com sucesso!');
      navigate('/paciente', { replace: true });
    } catch {
      mostrarToast('Não foi possível criar a conta. Tente outro e-mail.', 'erro');
    }
  });

  return (
    <main className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10 sm:max-w-lg lg:max-w-xl lg:py-14">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <LogoMelo className="h-auto w-52" />
          <div>
            <h1 className="font-titulo text-2xl font-bold text-tinta">Criar conta de paciente</h1>
            <p className="mt-2 text-sm text-tinta/70">
              Comece a agendar seus atendimentos na Melo Odontologia.
            </p>
          </div>
        </div>

        <form
          onSubmit={aoEnviar}
          noValidate
          className="space-y-4 rounded-3xl border border-institucional/10 bg-superficie p-5 shadow-suave"
        >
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
            {isSubmitting ? 'Criando conta...' : 'Criar conta'}
            {!isSubmitting && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-2 text-center text-sm">
          <Link
            to="/entrar-paciente"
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
