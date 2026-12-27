import { useMemo, useState } from 'react';
import { useLocation, useNavigate, useOutletContext } from 'react-router-dom';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { useToast } from '../../components/ui/ToastContexto';
import { IndicadorEtapas } from '../../features/agendamento/components/IndicadorEtapas';
import { EtapaConfirmacao } from '../../features/agendamento/components/EtapaConfirmacao';
import { EtapaDia } from '../../features/agendamento/components/EtapaDia';
import { EtapaHorario } from '../../features/agendamento/components/EtapaHorario';
import { EtapaProcedimento } from '../../features/agendamento/components/EtapaProcedimento';
import { EtapaRevisao } from '../../features/agendamento/components/EtapaRevisao';
import { EtapaProfissional } from '../../features/agendamento/components/EtapaProfissional';
import {
  useClinica,
  useCriarAgendamento,
  useDisponibilidade,
  useProcedimentos,
  useProfissionais,
} from '../../hooks/useDadosPaciente';
import type { ErroApi } from '../../services/api/clienteHttp';
import type { Paciente } from '../../types/paciente';
import { formatarDataLocal, hojeEmMaceio, obterMesesCalendario } from '../../utils/formatacao';

type EstadoNavegacao = {
  procedimentoId?: string;
  profissionalId?: string;
  dataInicial?: string;
  etapaInicial?: number;
} | null;

export function AgendarPacientePage() {
  const paciente = useOutletContext<Paciente>();
  const localizacao = useLocation();
  const navegar = useNavigate();
  const { mostrarToast } = useToast();
  const estado = (localizacao.state ?? null) as EstadoNavegacao;

  const [etapa, setEtapa] = useState(estado?.etapaInicial ?? 1);
  const [procedimentoId, setProcedimentoId] = useState<string | null>(
    estado?.procedimentoId ?? null,
  );
  const [profissionalId, setProfissionalId] = useState<string | null>(
    estado?.profissionalId ?? null,
  );
  const [data, setData] = useState<string | null>(estado?.dataInicial ?? null);
  const [horario, setHorario] = useState<string | null>(null);

  const meses = useMemo(() => obterMesesCalendario(), []);
  const hoje = useMemo(() => hojeEmMaceio(), []);

  const procedimentosQuery = useProcedimentos();
  const profissionaisQuery = useProfissionais();
  const clinicaQuery = useClinica();
  const disponibilidadeQuery = useDisponibilidade(data, procedimentoId, profissionalId);
  const criarAgendamento = useCriarAgendamento();

  const procedimentos = procedimentosQuery.data ?? [];
  const profissionais = profissionaisQuery.data ?? [];
  const procedimento = procedimentos.find((item) => item.id === procedimentoId);
  const profissional = profissionais.find((item) => item.id === profissionalId);
  const dataFormatada = data ? formatarDataLocal(data) : '';

  const irPara = (proxima: number) => setEtapa(proxima);

  const aoConfirmar = async () => {
    if (!procedimentoId || !profissionalId || !data || !horario) return;
    try {
      await criarAgendamento.mutateAsync({
        procedimentoId,
        profissionalId,
        data,
        horario,
      });
      mostrarToast('Consulta confirmada com sucesso!');
      setEtapa(6);
    } catch (erro) {
      const api = erro as ErroApi;
      mostrarToast(
        api?.status === 409
          ? api.mensagem || 'Este horário acabou de ser reservado. Escolha outro.'
          : api?.mensagem || 'Não foi possível confirmar o agendamento.',
        'erro',
      );
      if (api?.status === 409) {
        setHorario(null);
        setEtapa(4);
        void disponibilidadeQuery.refetch();
      }
    }
  };

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <IndicadorEtapas etapa={etapa} />

      {etapa === 1 &&
        (procedimentosQuery.isLoading ? (
          <EstadoCarregamento mensagem="Carregando procedimentos..." />
        ) : procedimentosQuery.isError || procedimentos.length === 0 ? (
          <EstadoErro
            mensagem="Não foi possível carregar os procedimentos."
            aoTentarNovamente={() => void procedimentosQuery.refetch()}
          />
        ) : (
          <EtapaProcedimento
            procedimentos={procedimentos}
            selecionadoId={procedimentoId}
            aoSelecionar={setProcedimentoId}
            aoContinuar={() => irPara(2)}
          />
        ))}

      {etapa === 2 &&
        (profissionaisQuery.isLoading ? (
          <EstadoCarregamento mensagem="Carregando profissionais..." />
        ) : profissionaisQuery.isError || profissionais.length === 0 ? (
          <EstadoErro
            mensagem="Não foi possível carregar os profissionais."
            aoTentarNovamente={() => void profissionaisQuery.refetch()}
          />
        ) : (
          <EtapaProfissional
            profissionais={profissionais}
            procedimento={procedimento}
            selecionadoId={profissionalId}
            aoSelecionar={setProfissionalId}
            aoVoltar={() => irPara(1)}
            aoContinuar={() => irPara(3)}
          />
        ))}

      {etapa === 3 && (
        <EtapaDia
          meses={meses}
          hoje={hoje}
          dataSelecionada={data}
          procedimento={procedimento}
          profissional={profissional}
          aoSelecionar={(novaData) => {
            setData(novaData);
            setHorario(null);
          }}
          aoVoltar={() => irPara(2)}
          aoContinuar={() => irPara(4)}
        />
      )}

      {etapa === 4 && (
        <EtapaHorario
          disponibilidade={disponibilidadeQuery.data}
          carregando={disponibilidadeQuery.isLoading}
          temErro={disponibilidadeQuery.isError}
          aoTentarNovamente={() => void disponibilidadeQuery.refetch()}
          dataFormatada={dataFormatada}
          duracaoMinutos={procedimento?.duracaoMinutos}
          horarioSelecionado={horario}
          aoSelecionar={setHorario}
          aoVoltar={() => irPara(3)}
          aoContinuar={() => irPara(5)}
        />
      )}

      {etapa === 5 && (
        <EtapaRevisao
          paciente={paciente}
          clinica={clinicaQuery.data}
          procedimento={procedimento}
          profissional={profissional}
          dataFormatada={dataFormatada}
          horario={horario ?? ''}
          confirmando={criarAgendamento.isPending}
          aoVoltar={() => irPara(4)}
          aoConfirmar={() => void aoConfirmar()}
        />
      )}

      {etapa === 6 && (
        <EtapaConfirmacao
          procedimento={procedimento}
          profissional={profissional}
          dataFormatada={dataFormatada}
          horario={horario ?? ''}
          aoLembrar={() => mostrarToast(`Lembrete registrado para ${dataFormatada} às ${horario}.`)}
          aoVoltarInicio={() => navegar('/paciente', { replace: true })}
        />
      )}
    </div>
  );
}
