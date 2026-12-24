package br.com.meloodontologia.service.paciente;

import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.dto.agendamento.AgendamentoResponse;
import br.com.meloodontologia.dto.paciente.PacienteCadastroRequest;
import br.com.meloodontologia.dto.paciente.PacienteResponse;
import br.com.meloodontologia.dto.paciente.PreferenciaConfortoRequest;
import br.com.meloodontologia.dto.paciente.RelatorioResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.mapper.agendamento.AgendamentoMapper;
import br.com.meloodontologia.repository.agendamento.AgendamentoRepository;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.repository.relatorio.RelatorioRepository;
import br.com.meloodontologia.repository.usuario.UsuarioRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PacienteService {

    private final PacienteRepository pacienteRepository;
    private final UsuarioRepository usuarioRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final RelatorioRepository relatorioRepository;
    private final AgendamentoMapper agendamentoMapper;
    private final Clock relogio;

    public PacienteService(PacienteRepository pacienteRepository, UsuarioRepository usuarioRepository,
                           AgendamentoRepository agendamentoRepository,
                           RelatorioRepository relatorioRepository,
                           AgendamentoMapper agendamentoMapper, Clock relogio) {
        this.pacienteRepository = pacienteRepository;
        this.usuarioRepository = usuarioRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.relatorioRepository = relatorioRepository;
        this.agendamentoMapper = agendamentoMapper;
        this.relogio = relogio;
    }

    @Transactional(readOnly = true)
    public PacienteResponse obterDoUsuario(UUID usuarioId) {
        Paciente paciente = buscarPaciente(usuarioId);
        List<AgendamentoResponse> consultas =
            agendamentoRepository.findByPacienteIdOrderByDataHoraInicioAsc(paciente.getId())
                .stream().map(agendamentoMapper::paraResponse).toList();
        List<RelatorioResponse> relatorios =
            relatorioRepository.findByPacienteIdOrderByDataRelatorioDesc(paciente.getId())
                .stream()
                .map(r -> new RelatorioResponse(r.getId(), r.getTitulo(), r.getDataRelatorio(),
                    r.getProfissional().getNomeExibicao(), r.getResumo()))
                .toList();
        return paraResponse(paciente, consultas, relatorios);
    }

    @Transactional
    public PacienteResponse cadastrar(UUID usuarioId, PacienteCadastroRequest request) {
        if (pacienteRepository.existsByUsuarioId(usuarioId)) {
            throw new RegraDeNegocioException("Este usuário já possui cadastro de paciente.");
        }
        if (pacienteRepository.existsByCpf(request.cpf())) {
            throw new RegraDeNegocioException("Este CPF já possui cadastro.");
        }
        Usuario usuario = usuarioRepository.findById(usuarioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Usuário não encontrado."));

        OffsetDateTime agora = OffsetDateTime.now(relogio);
        Paciente paciente = new Paciente(UUID.randomUUID(), usuario, request.nome().trim(),
            request.cpf(), request.telefone().trim(), usuario.getEmail(), request.dataNascimento(),
            request.primeiraConsulta(), request.preferenciaConforto(), request.alergias(), null, agora);
        pacienteRepository.save(paciente);
        return paraResponse(paciente, List.of(), List.of());
    }

    @Transactional
    public PacienteResponse atualizarPreferenciaConforto(UUID usuarioId,
                                                        PreferenciaConfortoRequest request) {
        Paciente paciente = buscarPaciente(usuarioId);
        paciente.atualizarPreferenciaConforto(request.preferencia().trim(),
            OffsetDateTime.now(relogio));
        return obterDoUsuario(usuarioId);
    }

    private Paciente buscarPaciente(UUID usuarioId) {
        return pacienteRepository.findByUsuarioId(usuarioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException(
                "Cadastro de paciente não encontrado. Complete seu cadastro para continuar."));
    }

    private PacienteResponse paraResponse(Paciente paciente, List<AgendamentoResponse> consultas,
                                          List<RelatorioResponse> relatorios) {
        return new PacienteResponse(
            paciente.getId(), paciente.getNome(), paciente.getCpf(), paciente.getTelefone(),
            paciente.getEmail(), paciente.getDataNascimento(), paciente.isPrimeiraConsulta(),
            paciente.getPreferenciaConforto(), paciente.getAlergias(), consultas, relatorios);
    }
}
