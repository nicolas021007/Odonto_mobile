import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Rotas } from '../../routes/rotas';
import * as agendamentoService from '../../services/agendamento/agendamentoService';
import * as pacienteService from '../../services/paciente/pacienteService';
import * as procedimentoService from '../../services/procedimento/procedimentoService';
import { PACIENTE, PROCEDIMENTOS } from '../../test/fixtures';
import { renderizarComProviders, stubAutenticacao } from '../../test/renderizar';

vi.mock('../../services/paciente/pacienteService');
vi.mock('../../services/procedimento/procedimentoService');
vi.mock('../../services/agendamento/agendamentoService');

describe('CompletarCadastroPacientePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubAutenticacao();
    vi.mocked(procedimentoService.listarProcedimentos).mockResolvedValue(PROCEDIMENTOS);
    vi.mocked(agendamentoService.listarAgendamentos).mockResolvedValue([]);
    vi.mocked(pacienteService.obterPaciente).mockResolvedValue(PACIENTE);
  });

  it('valida o CPF antes de enviar', async () => {
    const usuario = userEvent.setup();
    renderizarComProviders(<Rotas />, '/paciente/cadastro');

    await usuario.type(await screen.findByLabelText('Nome completo'), 'Lucas Andrade');
    await usuario.type(screen.getByLabelText('CPF'), '123');
    await usuario.click(screen.getByRole('button', { name: 'Concluir cadastro' }));

    expect(await screen.findByText('Informe o CPF no formato 000.000.000-00.')).toBeInTheDocument();
    expect(pacienteService.cadastrarPaciente).not.toHaveBeenCalled();
  });

  it('cadastra o paciente, formata o CPF e retorna ao início', async () => {
    const usuario = userEvent.setup();
    vi.mocked(pacienteService.cadastrarPaciente).mockResolvedValue(PACIENTE);

    renderizarComProviders(<Rotas />, '/paciente/cadastro');

    await usuario.type(await screen.findByLabelText('Nome completo'), 'Lucas Andrade');
    await usuario.type(screen.getByLabelText('CPF'), '11144477735');
    await usuario.type(screen.getByLabelText('Telefone'), '(79) 99911-2233');
    await usuario.type(screen.getByLabelText('Data de nascimento'), '1992-04-18');
    await usuario.click(screen.getByRole('button', { name: 'Concluir cadastro' }));

    expect(pacienteService.cadastrarPaciente).toHaveBeenCalledWith(
      expect.objectContaining({
        nome: 'Lucas Andrade',
        cpf: '111.444.777-35',
        telefone: '(79) 99911-2233',
        dataNascimento: '1992-04-18',
        primeiraConsulta: true,
      }),
    );
    expect(
      await screen.findByRole('heading', { name: /Olá, Lucas — seu sorriso em boas mãos/ }),
    ).toBeInTheDocument();
  });
});
