import { zodResolver } from '@hookform/resolvers/zod';
import { Send } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { EstadoVazio } from '../../components/ui/EstadoVazio';
import { useToast } from '../../components/ui/ToastContexto';
import { useContatosChat, useEnviarMensagem, useMensagens } from '../../hooks/useDadosPaciente';
import { mensagemSchema, type MensagemFormulario } from '../../schemas/mensagem/mensagemSchema';
import type { ErroApi } from '../../services/api/clienteHttp';
import { formatarHora } from '../../utils/formatacao';

export function ChatPacientePage() {
  const contatosQuery = useContatosChat();
  const [profissionalId, setProfissionalId] = useState<string | undefined>(undefined);
  const mensagensQuery = useMensagens(profissionalId);
  const enviar = useEnviarMensagem(profissionalId);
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

  const contatos = useMemo(() => contatosQuery.data ?? [], [contatosQuery.data]);
  const contatoSelecionado =
    contatos.find((contato) => contato.profissionalId === profissionalId) ?? contatos[0];

  useEffect(() => {
    if (!profissionalId && contatos.length > 0) {
      setProfissionalId(contatos[0].profissionalId);
    }
  }, [contatos, profissionalId]);

  const mensagens = mensagensQuery.data ?? [];

  useEffect(() => {
    fimLista.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [mensagens.length]);

  const aoEnviar = handleSubmit(async (dados) => {
    if (!contatoSelecionado) {
      mostrarToast('Nenhum dentista disponível para o chat no momento.', 'erro');
      return;
    }
    try {
      await enviar.mutateAsync(dados.texto.trim());
      reset({ texto: '' });
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(api.mensagem || 'Não foi possível enviar. Tente novamente.', 'erro');
    }
  });

  if (contatosQuery.isLoading) {
    return <EstadoCarregamento mensagem="Carregando chat..." />;
  }

  if (contatosQuery.isError) {
    return (
      <EstadoErro
        mensagem="Não foi possível carregar os contatos do chat."
        aoTentarNovamente={() => void contatosQuery.refetch()}
      />
    );
  }

  if (contatos.length === 0) {
    return (
      <div className="space-y-4">
        <div>
          <h1 className="text-xl font-bold text-tinta">Chat com o dentista</h1>
          <p className="text-sm text-tinta/65">Converse com o profissional que irá atendê-lo.</p>
        </div>
        <EstadoVazio descricao="Você ainda não tem um dentista vinculado. Agende uma consulta para liberar o chat." />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100dvh-14rem)] flex-col">
      <div className="mb-4">
        <h1 className="text-xl font-bold text-tinta">Chat com o dentista</h1>
        <p className="text-sm text-tinta/65">
          Converse com o profissional que irá atendê-lo.
        </p>
      </div>

      <div className="mb-3">
        <label htmlFor="contato-dentista" className="mb-1.5 block text-sm font-semibold text-tinta">
          Dentista
        </label>
        <select
          id="contato-dentista"
          className="field-input"
          value={contatoSelecionado?.profissionalId ?? ''}
          onChange={(e) => setProfissionalId(e.target.value)}
        >
          {contatos.map((contato) => (
            <option key={contato.profissionalId} value={contato.profissionalId}>
              {contato.nomeExibicao} — {contato.especialidade}
            </option>
          ))}
        </select>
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
          <EstadoVazio descricao="Nenhuma mensagem ainda. Envie a primeira!" />
        ) : (
          mensagens.map((mensagem) => {
            const minha = mensagem.remetente === 'PACIENTE';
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
                    {minha ? 'Você' : contatoSelecionado?.nomeExibicao ?? 'Dentista'}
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
            Mensagem para o dentista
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
