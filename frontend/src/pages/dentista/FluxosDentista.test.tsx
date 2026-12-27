import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Rotas } from '../../routes/rotas';
import * as dentistaService from '../../services/dentista/dentistaService';
import * as procedimentoService from '../../services/procedimento/procedimentoService';
import {
  AGENDAMENTOS_DENTISTA,
  PACIENTES_DENTISTA,
  PERFIL_DENTISTA,
  PROCEDIMENTOS,
  RELATORIOS_DENTISTA,
  RESUMO_DENTISTA,
} from '../../test/fixtures';
import { renderizarComProviders, stubAutenticacao, USUARIO_DENTISTA } from '../../test/renderizar';
import { hojeEmMaceio } from '../../utils/formatacao';

vi.mock('../../services/dentista/dentistaService');
vi.mock('../../services/procedimento/procedimentoService');

describe('Painel do dentista', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubAutenticacao(USUARIO_DENTISTA);
    vi.mocked(dentistaService.obterPerfilDentista).mockResolvedValue(PERFIL_DENTISTA);
    vi.mocked(dentistaService.obterResumoDentista).mockResolvedValue(RESUMO_DENTISTA);
    vi.mocked(dentistaService.listarAgendamentosDentista).mockResolvedValue(AGENDAMENTOS_DENTISTA);
    vi.mocked(dentistaService.listarPacientesDentista).mockResolvedValue(PACIENTES_DENTISTA);
    vi.mocked(dentistaService.listarRelatoriosDentista).mockResolvedValue(RELATORIOS_DENTISTA);
    vi.mocked(procedimentoService.listarProcedimentos).mockResolvedValue(PROCEDIMENTOS);
  });

  it('exibe o resumo com indicadores, próximos atendimentos e barra inferior de 5 abas', async () => {
    renderizarComProviders(<Rotas />, '/dentista');

    expect(
      await screen.findByRole('heading', { name: 'Visão Geral do Consultório' }),
    ).toBeInTheDocument();
    expect(screen.getByText('21')).toBeInTheDocument();
    expect(screen.getByText('CRO-SE 2841 • Melo Odontologia')).toBeInTheDocument();
    expect(screen.getByText('Mariana Costa')).toBeInTheDocument();

    const navegacao = screen.getByRole('navigation', { name: 'Navegação principal' });
    for (const rotulo of ['Resumo', 'Agenda', 'Pacientes', 'Relatórios', 'Perfil']) {
      expect(navegacao).toHaveTextContent(rotulo);
    }
    expect(navegacao.className).toContain('grid-cols-5');

    const moldura = screen.getByRole('main').parentElement;
    expect(moldura?.className).toContain('sm:max-w-3xl');
    expect(moldura?.className).toContain('lg:max-w-[1220px]');
  });

  it('filtra a agenda por status e aplica a regra de conflito 409 ao agendar', async () => {
    const usuario = userEvent.setup();
    vi.mocked(dentistaService.listarAgendamentosDentista).mockImplementation(async (status) =>
      AGENDAMENTOS_DENTISTA.filter((item) => !status || item.status === status),
    );
    vi.mocked(dentistaService.criarAgendamentoDentista).mockRejectedValueOnce({
      status: 409,
      mensagem: 'Conflito de horário.',
    });

    renderizarComProviders(<Rotas />, '/dentista/agenda');

    expect(await screen.findByText('Mariana Costa')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Concluídas' }));
    expect(dentistaService.listarAgendamentosDentista).toHaveBeenCalledWith('CONCLUIDA');
    expect(await screen.findByText('Pedro Almeida')).toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: /Agendar/ }));
    await usuario.selectOptions(screen.getByLabelText('Horário'), '10:30');
    await usuario.click(screen.getByRole('button', { name: 'Confirmar na Agenda' }));

    expect(
      await screen.findByText('Horário já ocupado. Escolha outro horário ou procedimento.'),
    ).toBeInTheDocument();
    expect(dentistaService.criarAgendamentoDentista).toHaveBeenCalledWith(
      expect.objectContaining({
        pacienteId: PACIENTES_DENTISTA[0].id,
        procedimentoId: PROCEDIMENTOS[0].id,
        data: hojeEmMaceio(),
        horario: '10:30',
      }),
    );
  });

  it('busca pacientes por nome ou alergia sem perder o foco e atualiza observações clínicas', async () => {
    const usuario = userEvent.setup();
    vi.mocked(dentistaService.listarPacientesDentista).mockImplementation(async (busca) =>
      PACIENTES_DENTISTA.filter(
        (item) =>
          !busca ||
          item.nome.toLowerCase().includes(busca.toLowerCase()) ||
          item.alergias.toLowerCase().includes(busca.toLowerCase()),
      ),
    );
    vi.mocked(dentistaService.atualizarObservacoesClinicas).mockResolvedValue({
      ...PACIENTES_DENTISTA[0],
      observacoesClinicas: 'Acompanhar sensibilidade.',
    });

    renderizarComProviders(<Rotas />, '/dentista/pacientes');

    const campo = await screen.findByLabelText('Buscar paciente por nome ou alergia');
    await usuario.type(campo, 'penicilina');

    expect(campo).toHaveValue('penicilina');
    expect(campo).toHaveFocus();
    expect(dentistaService.listarPacientesDentista).toHaveBeenCalledWith('penicilina');
    expect(await screen.findByText('Mariana Costa')).toBeInTheDocument();
    expect(screen.queryByText('Pedro Almeida')).not.toBeInTheDocument();

    await usuario.click(screen.getByRole('button', { name: 'Editar observações' }));
    await usuario.clear(screen.getByLabelText('Observações clínicas'));
    await usuario.type(screen.getByLabelText('Observações clínicas'), 'Acompanhar sensibilidade.');
    await usuario.click(screen.getByRole('button', { name: 'Salvar observações' }));

    expect(dentistaService.atualizarObservacoesClinicas).toHaveBeenCalledWith(
      PACIENTES_DENTISTA[0].id,
      { observacoes: 'Acompanhar sensibilidade.' },
    );
    expect(await screen.findByText('Observações clínicas atualizadas.')).toBeInTheDocument();
  });

  it('lista relatórios e cria um novo relatório', async () => {
    const usuario = userEvent.setup();
    vi.mocked(dentistaService.criarRelatorioDentista).mockResolvedValue(RELATORIOS_DENTISTA[0]);

    renderizarComProviders(<Rotas />, '/dentista/relatorios');

    expect(await screen.findByText('Profilaxia & Orientação')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: /Novo Relatório/ }));
    await usuario.type(screen.getByLabelText('Título'), 'Retorno de controle');
    await usuario.type(screen.getByLabelText('Resumo clínico'), 'Sem intercorrências no retorno.');
    await usuario.click(screen.getByRole('button', { name: 'Salvar Relatório' }));

    expect(dentistaService.criarRelatorioDentista).toHaveBeenCalledWith({
      pacienteId: PACIENTES_DENTISTA[0].id,
      titulo: 'Retorno de controle',
      resumo: 'Sem intercorrências no retorno.',
    });
    expect(
      await screen.findByText('Relatório salvo no histórico de atendimentos.'),
    ).toBeInTheDocument();
  });

  it('exibe e edita o perfil profissional', async () => {
    const usuario = userEvent.setup();
    vi.mocked(dentistaService.atualizarPerfilDentista).mockResolvedValue({
      ...PERFIL_DENTISTA,
      duracaoPadraoMinutos: 45,
    });

    renderizarComProviders(<Rotas />, '/dentista/perfil');

    expect(await screen.findAllByText('CRO-SE 2841')).toHaveLength(2);
    expect(screen.getByText('30 min')).toBeInTheDocument();
    await usuario.click(screen.getByRole('button', { name: 'Editar Dados' }));
    await usuario.selectOptions(screen.getByLabelText('Duração Padrão da Consulta'), '45');
    await usuario.click(screen.getByRole('button', { name: 'Salvar Alterações do Perfil' }));

    expect(dentistaService.atualizarPerfilDentista).toHaveBeenCalledWith(
      expect.objectContaining({
        cro: 'CRO-SE 2841',
        nomeExibicao: 'Dr. Melo',
        duracaoPadraoMinutos: 45,
      }),
    );
    expect(await screen.findByText('Dados profissionais atualizados.')).toBeInTheDocument();
    expect(await screen.findByText('45 min')).toBeInTheDocument();
  });
});
