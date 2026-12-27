import { ArrowLeft, Clock, MapPin, Phone, Stethoscope } from 'lucide-react';
import { Link } from 'react-router-dom';
import { LogoMelo } from '../../components/marca/LogoMelo';
import { EstadoCarregamento } from '../../components/ui/EstadoCarregamento';
import { EstadoErro } from '../../components/ui/EstadoErro';
import { useClinica, useProfissionais } from '../../hooks/useDadosPaciente';

export function ClinicaCuidadosPage() {
  const clinicaQuery = useClinica();
  const profissionaisQuery = useProfissionais();
  const clinica = clinicaQuery.data;
  const responsavel = profissionaisQuery.data?.[0];

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4">
      <Link
        to="/paciente"
        className="inline-flex min-h-11 items-center text-xs font-bold text-institucional"
      >
        <ArrowLeft className="mr-1 h-4 w-4" aria-hidden="true" />
        Voltar ao início
      </Link>

      {clinicaQuery.isLoading && <EstadoCarregamento mensagem="Carregando informações..." />}
      {clinicaQuery.isError && <EstadoErro aoTentarNovamente={() => void clinicaQuery.refetch()} />}

      {clinica && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:items-start">
          <div className="ui-card space-y-3 p-5">
            <LogoMelo variante="header" className="h-9 w-auto" />
            <h1 className="text-lg font-bold text-tinta">Sobre a {clinica.nome}</h1>
            <p className="text-xs leading-relaxed text-textoSuave sm:text-sm">
              Um espaço pensado para tornar o cuidado odontológico simples, claro e acolhedor —
              desde a primeira avaliação até o acompanhamento preventivo.
            </p>

            <div className="space-y-2 rounded-xl bg-fundo p-3.5 text-xs text-tinta">
              <p className="flex items-start gap-2">
                <Stethoscope
                  className="mt-0.5 h-4 w-4 shrink-0 text-institucional"
                  aria-hidden="true"
                />
                <span>
                  <strong>Responsável:</strong>{' '}
                  {responsavel
                    ? `${responsavel.nomeExibicao} (${responsavel.cro})`
                    : 'Dr. Melo (CRO-SE 2841)'}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-institucional" aria-hidden="true" />
                <span>
                  <strong>Endereço:</strong> {clinica.endereco}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-institucional" aria-hidden="true" />
                <span>
                  <strong>Funcionamento:</strong> {clinica.horarioFuncionamento}
                </span>
              </p>
              <p className="flex items-start gap-2">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-institucional" aria-hidden="true" />
                <span>
                  <strong>Contato direto:</strong> {clinica.telefone}
                </span>
              </p>
            </div>
          </div>

          <div className="ui-card rounded-xl border border-borda bg-suave p-4 text-xs leading-relaxed text-tinta">
            <p className="font-bold text-institucional">Seu conforto vem primeiro</p>
            <p className="mt-1">
              Sem pressa e sem filas: cada procedimento informa a duração estimada e você escolhe o
              profissional, o dia e o horário com total transparência.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
