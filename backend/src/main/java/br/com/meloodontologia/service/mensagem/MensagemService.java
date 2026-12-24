package br.com.meloodontologia.service.mensagem;

import br.com.meloodontologia.domain.mensagem.Mensagem;
import br.com.meloodontologia.domain.mensagem.RemetenteMensagem;
import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.dto.mensagem.MensagemRequest;
import br.com.meloodontologia.dto.mensagem.MensagemResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.mapper.mensagem.MensagemMapper;
import br.com.meloodontologia.repository.mensagem.MensagemRepository;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class MensagemService {

    private final MensagemRepository mensagemRepository;
    private final PacienteRepository pacienteRepository;
    private final MensagemMapper mapper;
    private final Clock relogio;

    public MensagemService(MensagemRepository mensagemRepository, PacienteRepository pacienteRepository,
                           MensagemMapper mapper, Clock relogio) {
        this.mensagemRepository = mensagemRepository;
        this.pacienteRepository = pacienteRepository;
        this.mapper = mapper;
        this.relogio = relogio;
    }

    @Transactional(readOnly = true)
    public List<MensagemResponse> listarDoUsuario(UUID usuarioId) {
        Paciente paciente = buscarPaciente(usuarioId);
        return mensagemRepository.findByPacienteIdOrderByEnviadaEmAsc(paciente.getId())
            .stream().map(mapper::paraResponse).toList();
    }

    @Transactional
    public MensagemResponse enviar(UUID usuarioId, MensagemRequest request) {
        Paciente paciente = buscarPaciente(usuarioId);
        Mensagem mensagem = new Mensagem(UUID.randomUUID(), paciente, RemetenteMensagem.PACIENTE,
            request.texto().trim(), OffsetDateTime.now(relogio));
        return mapper.paraResponse(mensagemRepository.save(mensagem));
    }

    private Paciente buscarPaciente(UUID usuarioId) {
        return pacienteRepository.findByUsuarioId(usuarioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException(
                "Cadastro de paciente não encontrado. Complete seu cadastro para conversar."));
    }
}
