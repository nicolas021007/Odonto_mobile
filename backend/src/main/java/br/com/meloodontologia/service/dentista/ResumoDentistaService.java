package br.com.meloodontologia.service.dentista;

import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.dentista.AgendamentoDentistaResponse;
import br.com.meloodontologia.dto.dentista.ResumoDentistaResponse;
import br.com.meloodontologia.mapper.dentista.AgendamentoDentistaMapper;
import br.com.meloodontologia.repository.agendamento.AgendamentoRepository;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.service.autorizacao.AutorizacaoDentistaService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
public class ResumoDentistaService {

    private final AgendamentoRepository agendamentoRepository;
    private final PacienteRepository pacienteRepository;
    private final AutorizacaoDentistaService autorizacaoDentistaService;
    private final AgendamentoDentistaMapper mapper;
    private final Clock relogio;
    private final ZoneId zona;

    public ResumoDentistaService(AgendamentoRepository agendamentoRepository,
                                 PacienteRepository pacienteRepository,
                                 AutorizacaoDentistaService autorizacaoDentistaService,
                                 AgendamentoDentistaMapper mapper, Clock relogio, ZoneId zona) {
        this.agendamentoRepository = agendamentoRepository;
        this.pacienteRepository = pacienteRepository;
        this.autorizacaoDentistaService = autorizacaoDentistaService;
        this.mapper = mapper;
        this.relogio = relogio;
        this.zona = zona;
    }

    @Transactional(readOnly = true)
    public ResumoDentistaResponse obter(UUID usuarioId) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        UUID profissionalId = profissional.getId();

        LocalDate hoje = LocalDate.now(relogio.withZone(zona));
        OffsetDateTime inicioMes = hoje.withDayOfMonth(1).atStartOfDay(zona).toOffsetDateTime();
        OffsetDateTime fimMes = hoje.plusMonths(1).withDayOfMonth(1).atStartOfDay(zona).toOffsetDateTime();
        int atendimentosNoMes = agendamentoRepository
            .findByProfissionalIdAndDataHoraInicioBetween(profissionalId, inicioMes, fimMes).size();
        int totalPacientes = pacienteRepository.buscarDoProfissional(profissionalId, "").size();

        List<AgendamentoDentistaResponse> proximas = agendamentoRepository
            .findByProfissionalIdAndStatusOrderByDataHoraInicioAsc(profissionalId, StatusAgendamento.PROXIMA)
            .stream().map(mapper::paraResponse).toList();
        int concluidas = agendamentoRepository
            .findByProfissionalIdAndStatusOrderByDataHoraInicioAsc(profissionalId, StatusAgendamento.CONCLUIDA)
            .size();

        return new ResumoDentistaResponse(
            atendimentosNoMes,
            totalPacientes,
            proximas.size(),
            concluidas,
            proximas.stream().limit(3).toList()
        );
    }
}
