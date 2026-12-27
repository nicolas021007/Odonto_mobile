import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Send } from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useParams } from 'react-router-dom';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { useToast } from '../../components/ui/ToastContexto';
import { useEnviarMensagemDentista, useMensagensDentista, usePacientesDentista } from '../../hooks/useDadosDentista';
import { mensagemSchema, type MensagemFormulario } from '../../schemas/mensagem/mensagemSchema';
import type { ErroApi } from '../../services/api/clienteHttp';
import { formatarHora } from '../../utils/formatacao';

export function ChatDentistaPage() {
  const { pacienteId } = useParams<{ pacienteId: string }>();
  const pacientesQuery = usePacientesDentista('');
  const mensagensQuery = useMensagensDentista(pacienteId);
  const enviar = useEnviarMensagemDentista(pacienteId ?? '');
  const { mostrarToast } = useToast();
  const fimLista = useRef<HTMLDivElement | null>(null);

  const paciente = useMemo(
    () => pacientesQuery.data?.find((item) => item.id === pacienteId),
    [pacientesQuery.data, pacienteId],
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<MensagemFormulario>({
    resolver: zodResolver(mensagemSchema),
    defaultValues: { texto: '' },
  });

  const mensagens = mensagensQuery.data ?? [];

  useEffect(() => {
    fimLista.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [mensagens.length]);

  const aoEnviar = handleSubmit(async (dados) => {
    if (!pacienteId) return;
    try {
      await enviar.mutateAsync(dados.texto.trim());
      reset({ texto: '' });
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(api.mensagem || 'Não foi possível enviar. Tente novamente.', 'erro');
    }
  });

  if (!pacienteId) {
    return <EstadoErro mensagem="Paciente não informado." />;
  }

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col">
      <div className="mb-4 flex items-start gap-3">
        <Link
          to="/dentista/pacientes"
          className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-borda bg-superficie text-tinta"
          aria-label="Voltar para pacientes"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-tinta">
            Chat com {paciente?.nome ?? 'paciente'}
          </h1>
          <p className="text-sm text-tinta/65">
            Mensagens vinculadas ao atendimento deste paciente.
          </p>
        </div>
      </div>

      <div
        className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-3xl border border-institucional/10 bg-superficie p-4"
        aria-live="polite"
        aria-label="Mensagens"
      >
        {mensagensQuery.isLoading ? (
          <EstadoCarregamento mensagem="Carregando mensagens..." />
        ) : mensagensQuery.isError ? (
          <EstadoErro
            mensagem="Não foi possível carregar as mensagens."
            aoTentarNovamente={() => void mensagensQuery.refetch()}
          />
        ) : mensagens.length === 0 ? (
          <EstadoVazio descricao="Nenhuma mensagem ainda. Envie a primeira orientação." />
        ) : (
          mensagens.map((mensagem) => {
            const minha = mensagem.remetente === 'CLINICA' || mensagem.remetente === 'DENTISTA';
            return (
              <div key={mensagem.id} className={`flex ${minha ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 shadow-suave sm:max-w-[75%] ${
                    minha
                      ? 'rounded-br-md bg-institucional text-white'
                      : 'rounded-bl-md bg-fundo text-tinta'
                  }`}
                >
                  <p className={`mb-1 text-[11px] font-semibold ${minha ? 'text-white/80' : 'text-institucional'}`}>
                    {minha ? 'Você' : paciente?.nome ?? 'Paciente'}
                  </p>
                  <p className="whitespace-pre-wrap break-words text-sm">{mensagem.texto}</p>
                  <p className={`mt-1.5 text-[11px] ${minha ? 'text-white/75' : 'text-tinta/55'}`}>
                    {formatarHora(mensagem.enviadaEm)}
                  </p>
                </div>
              </div>
            );
          })
        )}
        <div ref={fimLista} />
      </div>

      <form onSubmit={aoEnviar} className="mt-3 flex items-end gap-2 rounded-2xl bg-superficie p-2 shadow-suave">
        <div className="min-w-0 flex-1">
          <label htmlFor="texto" className="sr-only">
            Mensagem para o paciente
          </label>
          <textarea
            id="texto"
            rows={2}
            placeholder="Escreva sua mensagem..."
            aria-invalid={Boolean(errors.texto)}
            aria-describedby={errors.texto ? 'texto-erro' : undefined}
            className="max-h-32 min-h-11 w-full resize-y rounded-xl border border-tinta/15 bg-fundo px-3 py-2 text-sm text-tinta placeholder:text-tinta/40 focus:border-institucional"
            {...register('texto')}
          />
          {errors.texto && (
            <p id="texto-erro" className="mt-1 px-1 text-xs text-red-700">
              {errors.texto.message}
            </p>
          )}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          aria-label="Enviar mensagem"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-institucional text-white transition hover:bg-institucional/90 disabled:opacity-60"
        >
          <Send className="h-5 w-5" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
