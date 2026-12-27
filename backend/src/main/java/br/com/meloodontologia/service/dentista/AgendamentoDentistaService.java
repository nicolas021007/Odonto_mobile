package br.com.meloodontologia.service.dentista;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.procedimento.Procedimento;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.dentista.AgendamentoDentistaRequest;
import br.com.meloodontologia.dto.dentista.AgendamentoDentistaResponse;
import br.com.meloodontologia.exception.ConflitoDeHorarioException;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.mapper.dentista.AgendamentoDentistaMapper;
import br.com.meloodontologia.repository.agendamento.AgendamentoRepository;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.service.autorizacao.AutorizacaoDentistaService;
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
public class AgendamentoDentistaService {

    private final AgendamentoRepository agendamentoRepository;
    private final PacienteRepository pacienteRepository;
    private final DisponibilidadeService disponibilidadeService;
    private final AutorizacaoDentistaService autorizacaoDentistaService;
    private final AgendamentoDentistaMapper mapper;
    private final Clock relogio;
    private final ZoneId zona;

    public AgendamentoDentistaService(AgendamentoRepository agendamentoRepository,
                                      PacienteRepository pacienteRepository,
                                      DisponibilidadeService disponibilidadeService,
                                      AutorizacaoDentistaService autorizacaoDentistaService,
                                      AgendamentoDentistaMapper mapper, Clock relogio, ZoneId zona) {
        this.agendamentoRepository = agendamentoRepository;
        this.pacienteRepository = pacienteRepository;
        this.disponibilidadeService = disponibilidadeService;
        this.autorizacaoDentistaService = autorizacaoDentistaService;
        this.mapper = mapper;
        this.relogio = relogio;
        this.zona = zona;
    }

    @Transactional(readOnly = true)
    public List<AgendamentoDentistaResponse> listar(UUID usuarioId, String status) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        List<Agendamento> agendamentos = status == null || status.isBlank()
            ? agendamentoRepository.findByProfissionalIdOrderByDataHoraInicioAsc(profissional.getId())
            : agendamentoRepository.findByProfissionalIdAndStatusOrderByDataHoraInicioAsc(
                profissional.getId(), converterStatus(status));
        return agendamentos.stream().map(mapper::paraResponse).toList();
    }

    @Transactional
    public AgendamentoDentistaResponse criar(UUID usuarioId, AgendamentoDentistaRequest request) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        autorizacaoDentistaService.verificarProfissional(profissional.getId(), request.profissionalId());
        autorizacaoDentistaService.verificarPacienteDoProfissional(request.pacienteId(), profissional.getId());

        Paciente paciente = pacienteRepository.findById(request.pacienteId())
            .orElseThrow(() -> new RecursoNaoEncontradoException("Paciente não encontrado."));
        Procedimento procedimento = disponibilidadeService.buscarProcedimento(request.procedimentoId());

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
        Agendamento agendamento = new Agendamento(
            UUID.randomUUID(), paciente, profissional, procedimento, inicio,
            procedimento.getDuracaoMinutos(), StatusAgendamento.PROXIMA,
            request.observacoes(), OffsetDateTime.now(relogio));

        return mapper.paraResponse(agendamentoRepository.save(agendamento));
    }

    private StatusAgendamento converterStatus(String status) {
        try {
            return StatusAgendamento.valueOf(status.trim().toUpperCase(java.util.Locale.ROOT));
        } catch (IllegalArgumentException ex) {
            throw new RegraDeNegocioException("Status de agendamento inválido.");
        }
    }
}
