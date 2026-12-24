import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Rotas } from '../../routes/rotas';
import * as agendamentoService from '../../services/agendamento/agendamentoService';
import * as clinicaService from '../../services/clinica/clinicaService';
import * as pacienteService from '../../services/paciente/pacienteService';
import * as procedimentoService from '../../services/procedimento/procedimentoService';
import { CLINICA, PACIENTE, PROCEDIMENTOS } from '../../test/fixtures';
import { renderizarComProviders, stubAutenticacao } from '../../test/renderizar';

vi.mock('../../services/paciente/pacienteService');
vi.mock('../../services/procedimento/procedimentoService');
vi.mock('../../services/clinica/clinicaService');
vi.mock('../../services/agendamento/agendamentoService');

describe('AreaPacientePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubAutenticacao();
    vi.mocked(procedimentoService.listarProcedimentos).mockResolvedValue(PROCEDIMENTOS);
    vi.mocked(clinicaService.obterClinica).mockResolvedValue(CLINICA);
    vi.mocked(agendamentoService.listarAgendamentos).mockResolvedValue([]);
  });

  it('redireciona para completar o cadastro quando GET /pacientes/me retorna 404', async () => {
    vi.mocked(pacienteService.obterPaciente).mockRejectedValue({ status: 404, mensagem: 'Não encontrado' });

    renderizarComProviders(<Rotas />, '/paciente');

    expect(
      await screen.findByRole('heading', { name: 'Complete seu cadastro' }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('CPF')).toBeInTheDocument();
  });

  it('exibe o início com cabeçalho, navegação inferior e saudação do paciente', async () => {
    vi.mocked(pacienteService.obterPaciente).mockResolvedValue(PACIENTE);

    renderizarComProviders(<Rotas />, '/paciente');

    expect(
      await screen.findByRole('heading', { name: /Olá, Lucas — seu sorriso em boas mãos/ }),
    ).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Melo Odontologia' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Clínica & Cuidados' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Agendar' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Chat' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Perfil' })).toBeInTheDocument();
    expect(screen.getByText('Ambiente calmo e sem música')).toBeInTheDocument();
  });
});
