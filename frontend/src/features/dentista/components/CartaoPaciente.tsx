import { zodResolver } from '@hookform/resolvers/zod';
import { MessageCircle, Pencil } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { useToast } from '../../../components/ui/ToastContexto';
import { useAtualizarObservacoesClinicas } from '../../../hooks/useDadosDentista';
import {
  observacoesClinicasSchema,
  type ObservacoesClinicasFormulario,
} from '../../../schemas/dentista/dentistaSchema';
import type { ErroApi } from '../../../services/api/clienteHttp';
import type { PacienteDentista } from '../../../types/dentista';
import { formatarDataLocal } from '../../../utils/formatacao';
import { CampoErro } from './CampoErro';

export function CartaoPaciente({ paciente }: { paciente: PacienteDentista }) {
  const [editando, setEditando] = useState(false);
  const { mostrarToast } = useToast();
  const atualizar = useAtualizarObservacoesClinicas();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ObservacoesClinicasFormulario>({
    resolver: zodResolver(observacoesClinicasSchema),
    defaultValues: { observacoes: paciente.observacoesClinicas ?? '' },
  });

  const aoEditar = () => {
    reset({ observacoes: paciente.observacoesClinicas ?? '' });
    setEditando(true);
  };

  const aoSalvar = handleSubmit(async (dados) => {
    try {
      await atualizar.mutateAsync({ id: paciente.id, dados });
      mostrarToast('Observações clínicas atualizadas.');
      setEditando(false);
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(api.mensagem || 'Não foi possível salvar as observações.', 'erro');
    }
  });

  return (
    <article className="ui-card space-y-2 p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-tinta">{paciente.nome}</h2>
          <p className="text-xs text-textoSuave">
            {paciente.telefone} • Nasc.: {formatarDataLocal(paciente.dataNascimento)}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-suave px-2.5 py-1 text-[11px] font-bold text-institucional">
          {paciente.alergias}
        </span>
      </div>

      {editando ? (
        <form onSubmit={aoSalvar} className="space-y-2 rounded-xl bg-fundo p-3">
          <label
            htmlFor={`observacoes-${paciente.id}`}
            className="block text-xs font-semibold text-tinta"
          >
            Observações clínicas
          </label>
          <textarea
            id={`observacoes-${paciente.id}`}
            rows={3}
            className="field-input min-h-[76px] text-xs"
            aria-invalid={Boolean(errors.observacoes)}
            {...register('observacoes')}
          />
          <CampoErro mensagem={errors.observacoes?.message} />
          <div className="flex gap-2">
            <button type="submit" disabled={isSubmitting} className="btn-primary min-h-[44px] flex-1 text-xs">
              Salvar observações
            </button>
            <button
              type="button"
              onClick={() => setEditando(false)}
              className="btn-secondary min-h-[44px] px-3 text-xs"
            >
              Cancelar
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-2">
          <p className="rounded-xl bg-fundo p-2.5 text-xs text-tinta">
            <strong>Observações clínicas:</strong>{' '}
            {paciente.observacoesClinicas?.trim() || 'Sem observações adicionais.'}
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={aoEditar}
              className="flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-institucional hover:underline"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar observações
            </button>
            <Link
              to={`/dentista/chat/${paciente.id}`}
              className="flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-institucional hover:underline"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              Abrir chat
            </Link>
          </div>
        </div>
      )}
    </article>
  );
}
