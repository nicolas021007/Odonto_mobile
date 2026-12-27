import { zodResolver } from '@hookform/resolvers/zod';
import { Eye, EyeOff, ArrowRight } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../../components/ui/ToastContexto';
import { useAutenticacao } from '../../../hooks/useAutenticacao';
import {
  entradaSchema,
  type EntradaFormulario,
} from '../../../schemas/autenticacao/autenticacaoSchema';
import type { PerfilUsuario } from '../../../types/usuario';
import { LogoMelo } from '../../../components/marca/LogoMelo';

type Props = {
  perfil: PerfilUsuario;
};

export function FormularioEntrada({ perfil }: Props) {
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const navigate = useNavigate();
  const { mostrarToast } = useToast();
  const { entrar } = useAutenticacao();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EntradaFormulario>({
    resolver: zodResolver(entradaSchema),
    defaultValues: { email: '', senha: '' },
  });

  const titulo = perfil === 'DENTISTA' ? 'Acesso da equipe' : 'Entrar como paciente';
  const destino = perfil === 'DENTISTA' ? '/dentista' : '/paciente';
  const rotaAlternativa = perfil === 'DENTISTA' ? '/entrar-paciente' : '/entrar-dentista';

  const aoEnviar = handleSubmit(async (dados) => {
    try {
      const usuario = await entrar.mutateAsync(dados);
      if (usuario.perfil !== perfil) {
        mostrarToast('Esta conta pertence a outro perfil de acesso.', 'erro');
        return;
      }
      mostrarToast('Bem-vindo(a) de volta!');
      navigate(destino, { replace: true });
    } catch {
      mostrarToast('E-mail ou senha inválidos.', 'erro');
    }
  });

  return (
    <main className="flex min-h-screen flex-col bg-fundo pb-[env(safe-area-inset-bottom)]">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10 sm:max-w-lg lg:max-w-xl lg:py-14">
        <div className="mb-8 flex flex-col items-center gap-4 text-center">
          <LogoMelo className="h-auto w-52" />
          <div>
            <h1 className="font-titulo text-2xl font-bold text-tinta">{titulo}</h1>
            <p className="mt-2 text-sm text-tinta/70">
              {perfil === 'DENTISTA'
                ? 'Acesse a agenda e os dados clínicos da clínica.'
                : 'Acompanhe seus agendamentos e orientações.'}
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
                autoComplete="current-password"
                placeholder="Sua senha"
                aria-invalid={Boolean(errors.senha)}
                aria-describedby={errors.senha ? 'senha-erro' : undefined}
                className="h-12 w-full rounded-xl border border-tinta/20 bg-fundo pl-4 pr-12 text-base text-tinta placeholder:text-tinta/40 focus:border-institucional"
                {...register('senha')}
              />
              <button
                type="button"
                onClick={() => setMostrarSenha((atual) => !atual)}
                aria-label={mostrarSenha ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute right-1 top-1 flex h-10 w-10 items-center justify-center rounded-lg text-tinta/60 hover:bg-suave"
              >
                {mostrarSenha ? (
                  <EyeOff className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Eye className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
            {errors.senha && (
              <p id="senha-erro" className="mt-1.5 text-sm text-red-700">
                {errors.senha.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-institucional text-base font-semibold text-white transition hover:bg-institucional/90 disabled:opacity-60"
          >
            {isSubmitting ? 'Entrando...' : 'Entrar'}
            {!isSubmitting && <ArrowRight className="h-5 w-5" aria-hidden="true" />}
          </button>
        </form>

        <div className="mt-6 flex flex-col items-center gap-3 text-center text-sm">
          {perfil === 'PACIENTE' ? (
            <Link to="/cadastro-paciente" className="font-semibold text-institucional underline">
              Ainda não tem conta? Cadastre-se
            </Link>
          ) : (
            <Link to="/cadastro-dentista" className="font-semibold text-institucional underline">
              Ainda não tem conta? Cadastre-se como dentista
            </Link>
          )}
          <Link to={rotaAlternativa} className="min-h-11 py-2 font-medium text-tinta/70 underline">
            {perfil === 'DENTISTA' ? 'Entrar como paciente' : 'Sou dentista ou equipe'}
          </Link>
          <Link to="/" className="min-h-11 py-2 text-tinta/60">
            Voltar ao início
          </Link>
        </div>
      </div>
    </main>
  );
}
