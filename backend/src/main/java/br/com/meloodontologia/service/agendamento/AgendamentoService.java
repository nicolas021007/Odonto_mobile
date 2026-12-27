package br.com.meloodontologia.service.agendamento;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.procedimento.Procedimento;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.agendamento.AgendamentoRequest;
import br.com.meloodontologia.dto.agendamento.AgendamentoResponse;
import br.com.meloodontologia.exception.ConflitoDeHorarioException;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.mapper.agendamento.AgendamentoMapper;
import br.com.meloodontologia.repository.agendamento.AgendamentoRepository;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.service.disponibilidade.DisponibilidadeService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final PacienteRepository pacienteRepository;
    private final DisponibilidadeService disponibilidadeService;
    private final AgendamentoMapper mapper;
    private final Clock relogio;
    private final ZoneId zona;

    public AgendamentoService(AgendamentoRepository agendamentoRepository,
                              PacienteRepository pacienteRepository,
                              DisponibilidadeService disponibilidadeService,
                              AgendamentoMapper mapper, Clock relogio, ZoneId zona) {
        this.agendamentoRepository = agendamentoRepository;
        this.pacienteRepository = pacienteRepository;
        this.disponibilidadeService = disponibilidadeService;
        this.mapper = mapper;
        this.relogio = relogio;
        this.zona = zona;
    }

    @Transactional
    public AgendamentoResponse criar(UUID usuarioId, AgendamentoRequest request) {
        Paciente paciente = pacienteRepository.findByUsuarioId(usuarioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException(
                "Cadastro de paciente não encontrado. Complete seu cadastro para agendar."));
        Procedimento procedimento = disponibilidadeService.buscarProcedimento(request.procedimentoId());
        Profissional profissional = disponibilidadeService.buscarProfissional(request.profissionalId());

        LocalTime hora = LocalTime.parse(request.horario());
        DisponibilidadeService.AvaliacaoHorario avaliacao = disponibilidadeService.avaliarHorario(
            request.data(), hora, procedimento, profissional);
        if (!avaliacao.disponivel()) {
            if (avaliacao.conflito()) {
                throw new ConflitoDeHorarioException(avaliacao.motivo());
            }
            throw new RegraDeNegocioException(avaliacao.motivo());
        }

        OffsetDateTime inicio = LocalDateTime.of(request.data(), hora).atZone(zona).toOffsetDateTime();
        OffsetDateTime agora = OffsetDateTime.now(relogio);
        Agendamento agendamento = new Agendamento(
            UUID.randomUUID(), paciente, profissional, procedimento, inicio,
            procedimento.getDuracaoMinutos(), StatusAgendamento.PROXIMA,
            request.observacoes(), agora);

        return mapper.paraResponse(agendamentoRepository.save(agendamento));
    }

    @Transactional(readOnly = true)
    public List<AgendamentoResponse> listarDoUsuario(UUID usuarioId) {
        Paciente paciente = pacienteRepository.findByUsuarioId(usuarioId)
            .orElseThrow(() -> new RecursoNaoEncontradoException(
                "Cadastro de paciente não encontrado. Complete seu cadastro para continuar."));
        return agendamentoRepository.findByPacienteIdOrderByDataHoraInicioAsc(paciente.getId())
            .stream().map(mapper::paraResponse).toList();
    }
}
