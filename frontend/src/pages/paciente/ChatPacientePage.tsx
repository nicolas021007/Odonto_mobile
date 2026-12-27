import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { useToast } from '../../components/ui/ToastContexto';
import { useEnviarMensagem, useMensagens } from '../../hooks/useDadosPaciente';
import { mensagemSchema, type MensagemFormulario } from '../../schemas/mensagem/mensagemSchema';
import type { ErroApi } from '../../services/api/clienteHttp';
import { formatarHora } from '../../utils/formatacao';

export function ChatPacientePage() {
  const mensagensQuery = useMensagens();
  const enviar = useEnviarMensagem();
  const { mostrarToast } = useToast();
  const fimLista = useRef<HTMLDivElement | null>(null);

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
    fimLista.current?.scrollIntoView?.({ block: 'nearest' });
  }, [mensagens.length]);

  const aoEnviar = handleSubmit(async ({ texto }) => {
    try {
      await enviar.mutateAsync(texto);
      reset();
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(api?.mensagem ?? 'Não foi possível enviar sua mensagem.', 'erro');
    }
  });

  return (
    <div className="mx-auto w-full max-w-4xl space-y-3">
      <div className="ui-card flex items-center justify-between p-3.5 sm:p-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-institucional text-sm font-bold text-white">
            M
          </div>
          <div>
            <h1 className="text-sm font-bold text-tinta">Dr. Melo • Melo Odontologia</h1>
            <p className="text-[11px] font-semibold text-confirmacao">
              ● Tire dúvidas antes da consulta
            </p>
          </div>
        </div>
      </div>

      {mensagensQuery.isLoading && <EstadoCarregamento mensagem="Carregando conversa..." />}
      {mensagensQuery.isError && (
        <EstadoErro aoTentarNovamente={() => void mensagensQuery.refetch()} />
      )}
      {mensagensQuery.isSuccess && mensagens.length === 0 && (
        <EstadoVazio
          titulo="Nenhuma mensagem ainda"
          descricao="Escreva sua dúvida sobre o atendimento. A equipe responde por aqui."
        />
      )}

      {mensagens.length > 0 && (
        <div className="ui-card max-h-80 space-y-3 overflow-y-auto bg-[#F7FAF7] p-4 sm:max-h-[420px] lg:max-h-[520px]">
          {mensagens.map((msg) => {
            const doPaciente = msg.remetente === 'PACIENTE';
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${doPaciente ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed sm:max-w-[70%] sm:text-sm lg:max-w-[60%] ${
                    doPaciente
                      ? 'rounded-br-sm bg-institucional text-white'
                      : 'rounded-bl-sm border border-borda bg-superficie text-tinta'
                  }`}
                >
                  {msg.texto}
                </div>
                <span className="mt-1 text-[10px] text-textoSuave">
                  {doPaciente ? 'Você' : 'Dr. Melo'} • {formatarHora(msg.enviadaEm)}
                </span>
              </div>
            );
          })}
          <div ref={fimLista} aria-hidden="true" />
        </div>
      )}

      <form onSubmit={aoEnviar} noValidate className="flex items-start gap-2">
        <div className="flex-1">
          <label htmlFor="mensagem-texto" className="sr-only">
            Escreva sua dúvida sobre o atendimento
          </label>
          <input
            id="mensagem-texto"
            type="text"
            placeholder="Escreva sua dúvida sobre o atendimento..."
            aria-invalid={Boolean(errors.texto)}
            className="field-input"
            {...register('texto')}
          />
          {errors.texto && <p className="mt-1 text-xs text-red-700">{errors.texto.message}</p>}
        </div>
        <button
          type="submit"
          disabled={isSubmitting || enviar.isPending}
          className="btn-primary shrink-0 px-4 text-xs sm:text-sm"
        >
          <Send className="h-4 w-4" aria-hidden="true" />
          Enviar
        </button>
      </form>
    </div>
  );
}
