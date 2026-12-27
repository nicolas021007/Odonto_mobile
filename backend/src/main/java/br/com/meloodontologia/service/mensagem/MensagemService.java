package br.com.meloodontologia.service.mensagem;

import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import br.com.meloodontologia.domain.mensagem.Mensagem;
import br.com.meloodontologia.domain.mensagem.RemetenteMensagem;
import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.mensagem.ContatoChatResponse;
import br.com.meloodontologia.dto.mensagem.MensagemRequest;
import br.com.meloodontologia.dto.mensagem.MensagemResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.mapper.mensagem.MensagemMapper;
import br.com.meloodontologia.repository.agendamento.AgendamentoRepository;
import br.com.meloodontologia.repository.mensagem.MensagemRepository;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import br.com.meloodontologia.service.autorizacao.AutorizacaoDentistaService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
public class MensagemService {

    private final MensagemRepository mensagemRepository;
    private final PacienteRepository pacienteRepository;
    private final ProfissionalRepository profissionalRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final AutorizacaoDentistaService autorizacaoDentistaService;
    private final MensagemMapper mapper;
    private final Clock relogio;

    public MensagemService(MensagemRepository mensagemRepository, PacienteRepository pacienteRepository,
                           ProfissionalRepository profissionalRepository,
                           AgendamentoRepository agendamentoRepository,
                           AutorizacaoDentistaService autorizacaoDentistaService,
                           MensagemMapper mapper, Clock relogio) {
        this.mensagemRepository = mensagemRepository;
        this.pacienteRepository = pacienteRepository;
        this.profissionalRepository = profissionalRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.autorizacaoDentistaService = autorizacaoDentistaService;
        this.mapper = mapper;
        this.relogio = relogio;
    }

    @Transactional(readOnly = true)
    public List<MensagemResponse> listarMensagensDoPaciente(UUID usuarioId, UUID profissionalId) {
        Paciente paciente = buscarPacientePorUsuario(usuarioId);
        List<Mensagem> mensagens;
        if (profissionalId != null) {
            garantirRelacaoPacienteProfissional(paciente.getId(), profissionalId);
            mensagens = mensagemRepository.buscarConversa(paciente.getId(), profissionalId);
        } else {
            mensagens = mensagemRepository.findByPacienteIdOrderByEnviadaEmAsc(paciente.getId());
        }
        return mensagens.stream().map(mapper::paraResponse).toList();
    }

    @Transactional
    public MensagemResponse enviarMensagemDoPaciente(UUID usuarioId, MensagemRequest requisicao) {
        Paciente paciente = buscarPacientePorUsuario(usuarioId);
        Profissional profissional = resolverProfissionalParaPaciente(paciente.getId(), requisicao.profissionalId());

        Mensagem mensagem = new Mensagem(
            UUID.randomUUID(),
            paciente,
            profissional,
            RemetenteMensagem.PACIENTE,
            requisicao.texto().trim(),
            OffsetDateTime.now(relogio)
        );
        mensagemRepository.save(mensagem);
        return mapper.paraResponse(mensagem);
    }

    @Transactional(readOnly = true)
    public List<ContatoChatResponse> listarContatosDoPaciente(UUID usuarioId) {
        Paciente paciente = buscarPacientePorUsuario(usuarioId);
        return agendamentoRepository.buscarProfissionaisDoPaciente(paciente.getId()).stream()
            .map(p -> new ContatoChatResponse(p.getId(), p.getNome(), p.getNomeExibicao(), p.getEspecialidade()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<MensagemResponse> listarMensagensDoDentista(UUID usuarioId, UUID pacienteId) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        autorizacaoDentistaService.verificarPacienteDoProfissional(pacienteId, profissional.getId());
        return mensagemRepository.buscarConversa(pacienteId, profissional.getId())
            .stream()
            .map(mapper::paraResponse)
            .toList();
    }

    @Transactional
    public MensagemResponse enviarMensagemDoDentista(UUID usuarioId, UUID pacienteId, MensagemRequest requisicao) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        autorizacaoDentistaService.verificarPacienteDoProfissional(pacienteId, profissional.getId());
        Paciente paciente = pacienteRepository.findById(pacienteId)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Paciente não encontrado."));

        Mensagem mensagem = new Mensagem(
            UUID.randomUUID(),
            paciente,
            profissional,
            RemetenteMensagem.CLINICA,
            requisicao.texto().trim(),
            OffsetDateTime.now(relogio)
        );
        mensagemRepository.save(mensagem);
        return mapper.paraResponse(mensagem);
    }

    private Paciente buscarPacientePorUsuario(UUID usuarioId) {
        return pacienteRepository.findByUsuarioId(usuarioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException(
                "Cadastro de paciente não encontrado para este usuário."));
    }

    private void garantirRelacaoPacienteProfissional(UUID pacienteId, UUID profissionalId) {
        if (!agendamentoRepository.existsByPacienteIdAndProfissionalId(pacienteId, profissionalId)) {
            throw new RecursoNaoEncontradoException("Profissional não encontrado para este paciente.");
        }
    }

    private Profissional resolverProfissionalParaPaciente(UUID pacienteId, UUID profissionalIdInformado) {
        if (profissionalIdInformado != null) {
            garantirRelacaoPacienteProfissional(pacienteId, profissionalIdInformado);
            return profissionalRepository.findById(profissionalIdInformado)
                .orElseThrow(() -> new RecursoNaoEncontradoException("Profissional não encontrado."));
        }

        List<Profissional> profissionais = agendamentoRepository.buscarProfissionaisDoPaciente(pacienteId);
        if (profissionais.isEmpty()) {
            // Compatibilidade: ambiente sem agendamento vinculado ainda.
            List<Profissional> todos = profissionalRepository.findAllByOrderByCroAsc();
            if (todos.isEmpty()) {
                throw new RegraDeNegocioException("Nenhum profissional disponível para o chat.");
            }
            return todos.get(0);
        }
        if (profissionais.size() == 1) {
            return profissionais.get(0);
        }

        // Prefere profissional com agendamento agendado/confirmado futuro; senão o primeiro.
        List<Profissional> ativos = agendamentoRepository.buscarProfissionaisDoPacientePorStatus(
            pacienteId, List.of(StatusAgendamento.PROXIMA));
        if (!ativos.isEmpty()) {
            return ativos.get(0);
        }
        return profissionais.get(0);
    }
}
