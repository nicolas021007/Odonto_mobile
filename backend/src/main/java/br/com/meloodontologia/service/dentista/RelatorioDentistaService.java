package br.com.meloodontologia.service.dentista;

import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.domain.relatorio.Relatorio;
import br.com.meloodontologia.dto.dentista.RelatorioDentistaRequest;
import br.com.meloodontologia.dto.dentista.RelatorioDentistaResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.mapper.dentista.RelatorioDentistaMapper;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.repository.relatorio.RelatorioRepository;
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
public class RelatorioDentistaService {

    private final RelatorioRepository relatorioRepository;
    private final PacienteRepository pacienteRepository;
    private final AutorizacaoDentistaService autorizacaoDentistaService;
    private final RelatorioDentistaMapper mapper;
    private final Clock relogio;
    private final ZoneId zona;

    public RelatorioDentistaService(RelatorioRepository relatorioRepository,
                                    PacienteRepository pacienteRepository,
                                    AutorizacaoDentistaService autorizacaoDentistaService,
                                    RelatorioDentistaMapper mapper, Clock relogio, ZoneId zona) {
        this.relatorioRepository = relatorioRepository;
        this.pacienteRepository = pacienteRepository;
        this.autorizacaoDentistaService = autorizacaoDentistaService;
        this.mapper = mapper;
        this.relogio = relogio;
        this.zona = zona;
    }

    @Transactional(readOnly = true)
    public List<RelatorioDentistaResponse> listar(UUID usuarioId) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        return relatorioRepository.findByProfissionalIdOrderByDataRelatorioDesc(profissional.getId())
            .stream().map(mapper::paraResponse).toList();
    }

    @Transactional
    public RelatorioDentistaResponse criar(UUID usuarioId, RelatorioDentistaRequest request) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        autorizacaoDentistaService.verificarPacienteDoProfissional(request.pacienteId(), profissional.getId());
        Paciente paciente = pacienteRepository.findById(request.pacienteId())
            .orElseThrow(() -> new RecursoNaoEncontradoException("Paciente não encontrado."));

        OffsetDateTime agora = OffsetDateTime.now(relogio);
        LocalDate data = request.dataRelatorio() != null
            ? request.dataRelatorio() : LocalDate.now(relogio.withZone(zona));
        Relatorio relatorio = new Relatorio(
            UUID.randomUUID(), paciente, profissional, request.titulo().trim(), data,
            request.resumo().trim(), agora);
        return mapper.paraResponse(relatorioRepository.save(relatorio));
    }
}
