import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Rotas } from '../../routes/rotas';
import * as mensagemService from '../../services/mensagem/mensagemService';
import * as pacienteService from '../../services/paciente/pacienteService';
import { PACIENTE } from '../../test/fixtures';
import { renderizarComProviders, stubAutenticacao } from '../../test/renderizar';

vi.mock('../../services/paciente/pacienteService');
vi.mock('../../services/mensagem/mensagemService');

const MENSAGENS = [
  {
    id: '77777777-1111-1111-1111-111111111111',
    remetente: 'DENTISTA',
    texto: 'Olá, Lucas! Como posso te ajudar antes da consulta?',
    enviadaEm: '2026-12-24T09:00:00-03:00',
  },
  {
    id: '77777777-2222-2222-2222-222222222222',
    remetente: 'PACIENTE',
    texto: 'Gostaria de saber se devo jejuar.',
    enviadaEm: '2026-12-24T09:05:00-03:00',
  },
];

describe('ChatPacientePage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stubAutenticacao();
    vi.mocked(pacienteService.obterPaciente).mockResolvedValue(PACIENTE);
    vi.mocked(mensagemService.listarMensagens).mockResolvedValue(MENSAGENS);
  });

  it('exibe a conversa e envia uma nova mensagem pelo serviço', async () => {
    const usuario = userEvent.setup();
    vi.mocked(mensagemService.enviarMensagem).mockResolvedValue({
      id: '77777777-3333-3333-3333-333333333333',
      remetente: 'PACIENTE',
      texto: 'Obrigado pela orientação!',
      enviadaEm: '2026-12-24T09:10:00-03:00',
    });

    renderizarComProviders(<Rotas />, '/paciente/chat');

    expect(
      await screen.findByText('Olá, Lucas! Como posso te ajudar antes da consulta?'),
    ).toBeInTheDocument();
    expect(screen.getByText('Gostaria de saber se devo jejuar.')).toBeInTheDocument();

    await usuario.type(screen.getByLabelText('Escreva sua dúvida sobre o atendimento'), 'Obrigado pela orientação!');
    await usuario.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(mensagemService.enviarMensagem).toHaveBeenCalledWith('Obrigado pela orientação!');
  });

  it('exibe toast de erro quando o envio falha', async () => {
    const usuario = userEvent.setup();
    vi.mocked(mensagemService.enviarMensagem).mockRejectedValue({
      status: 400,
      mensagem: 'Não foi possível enviar sua mensagem.',
    });

    renderizarComProviders(<Rotas />, '/paciente/chat');
    await screen.findByText('Gostaria de saber se devo jejuar.');

    await usuario.type(screen.getByLabelText('Escreva sua dúvida sobre o atendimento'), 'Dúvida');
    await usuario.click(screen.getByRole('button', { name: 'Enviar' }));

    expect(await screen.findByText('Não foi possível enviar sua mensagem.')).toBeInTheDocument();
  });
});
