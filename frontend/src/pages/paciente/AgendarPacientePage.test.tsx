import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Rotas } from '../../routes/rotas';
import * as agendamentoService from '../../services/agendamento/agendamentoService';
import * as clinicaService from '../../services/clinica/clinicaService';
import * as disponibilidadeService from '../../services/disponibilidade/disponibilidadeService';
import * as pacienteService from '../../services/paciente/pacienteService';
import * as procedimentoService from '../../services/procedimento/procedimentoService';
import * as profissionalService from '../../services/profissional/profissionalService';
import {
  CLINICA,
  PACIENTE,
  PROCEDIMENTOS,
  PROFISSIONAIS,
  disponibilidadePara,
  proximoDiaUtil,
} from '../../test/fixtures';
import { renderizarComProviders, stubAutenticacao } from '../../test/renderizar';
import { formatarDataLocal } from '../../utils/formatacao';

vi.mock('../../services/paciente/pacienteService');
vi.mock('../../services/procedimento/procedimentoService');
vi.mock('../../services/profissional/profissionalService');
vi.mock('../../services/clinica/clinicaService');
vi.mock('../../services/disponibilidade/disponibilidadeService');
vi.mock('../../services/agendamento/agendamentoService');

const data = proximoDiaUtil();

describe('AgendarPacientePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubAutenticacao();
    vi.mocked(pacienteService.obterPaciente).mockResolvedValue(PACIENTE);
    vi.mocked(procedimentoService.listarProcedimentos).mockResolvedValue(PROCEDIMENTOS);
    vi.mocked(profissionalService.listarProfissionais).mockResolvedValue(PROFISSIONAIS);
    vi.mocked(clinicaService.obterClinica).mockResolvedValue(CLINICA);
    vi.mocked(disponibilidadeService.consultarDisponibilidade).mockResolvedValue(
      disponibilidadePara(data),
    );
    vi.mocked(agendamentoService.listarAgendamentos).mockResolvedValue([]);
  });

  it('mostra toast amigável no conflito 409 e permite concluir após escolher outro horário', async () => {
    const usuario = userEvent.setup();
    vi.mocked(agendamentoService.criarAgendamento)
      .mockRejectedValueOnce({ status: 409, mensagem: 'Este horário já foi reservado. Escolha outro.' })
      .mockResolvedValueOnce({
        id: '66666666-1111-1111-1111-111111111111',
        dataHoraInicio: `${data}T08:00:00-03:00`,
        dataHoraFim: `${data}T08:30:00-03:00`,
        duracaoMinutos: 30,
        status: 'PROXIMA',
        observacoes: null,
        procedimentoTitulo: PROCEDIMENTOS[0].titulo,
        procedimentoSelo: PROCEDIMENTOS[0].selo,
        profissionalNomeExibicao: PROFISSIONAIS[0].nomeExibicao,
        profissionalCro: PROFISSIONAIS[0].cro,
      });

    renderizarComProviders(<Rotas />, '/paciente/agendar');

    expect(await screen.findByText('O que você precisa hoje?')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: /Avaliação & Check-up Preventivo/ }));
    await usuario.click(screen.getByRole('button', { name: /Continuar para Profissional/ }));
    await usuario.click(screen.getByRole('button', { name: /Dr. Melo/ }));
    await usuario.click(screen.getByRole('button', { name: /Escolher Dia/ }));
    await usuario.click(
      screen.getByRole('button', { name: formatarDataLocal(data), hidden: false }),
    );
    await usuario.click(screen.getByRole('button', { name: /Ver Horários/ }));

    expect(await screen.findByRole('button', { name: '08:00' })).toBeInTheDocument();
    expect(screen.getAllByTitle('Horário reservado')[0]).toHaveTextContent('08:30');
    await usuario.click(screen.getByRole('button', { name: '08:00' }));
    await usuario.click(screen.getByRole('button', { name: /Revisar Consulta/ }));
    await usuario.click(screen.getByRole('button', { name: /Confirmar Consulta/ }));

    expect(await screen.findByText('Este horário já foi reservado. Escolha outro.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Escolha o horário' })).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: '08:00' }));
    await usuario.click(screen.getByRole('button', { name: /Revisar Consulta/ }));
    await usuario.click(screen.getByRole('button', { name: /Confirmar Consulta/ }));

    expect(
      await screen.findByRole('heading', { name: 'Consulta marcada com sucesso!' }),
    ).toBeInTheDocument();
    expect(agendamentoService.criarAgendamento).toHaveBeenCalledTimes(2);
    expect(agendamentoService.criarAgendamento).toHaveBeenLastCalledWith({
      procedimentoId: PROCEDIMENTOS[0].id,
      profissionalId: PROFISSIONAIS[0].id,
      data,
      horario: '08:00',
    });
  });

  it('exibe dia fechado quando a API indica bloqueio', async () => {
    vi.mocked(disponibilidadeService.consultarDisponibilidade).mockResolvedValue({
      data,
      fechado: true,
      motivoFechamento: 'Reunião de equipe e manutenção dos equipamentos',
      turnos: [],
    });

    renderizarComProviders(<Rotas />, '/paciente/agendar', {
      procedimentoId: PROCEDIMENTOS[0].id,
      profissionalId: PROFISSIONAIS[0].id,
      dataInicial: data,
      etapaInicial: 4,
    });

    expect(await screen.findByText('Sem atendimento nesta data')).toBeInTheDocument();
    expect(
      screen.getByText('Reunião de equipe e manutenção dos equipamentos'),
    ).toBeInTheDocument();
  });
});
