package br.com.meloodontologia.service.disponibilidade;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import br.com.meloodontologia.domain.disponibilidade.BloqueioAgenda;
import br.com.meloodontologia.domain.procedimento.Procedimento;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.disponibilidade.DisponibilidadeResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.repository.agendamento.AgendamentoRepository;
import br.com.meloodontologia.repository.disponibilidade.BloqueioAgendaRepository;
import br.com.meloodontologia.repository.procedimento.ProcedimentoRepository;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
public class DisponibilidadeService {

    private final ProcedimentoRepository procedimentoRepository;
    private final ProfissionalRepository profissionalRepository;
    private final BloqueioAgendaRepository bloqueioRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final Clock relogio;
    private final ZoneId zona;

    public DisponibilidadeService(ProcedimentoRepository procedimentoRepository,
                                  ProfissionalRepository profissionalRepository,
                                  BloqueioAgendaRepository bloqueioRepository,
                                  AgendamentoRepository agendamentoRepository,
                                  Clock relogio, ZoneId zona) {
        this.procedimentoRepository = procedimentoRepository;
        this.profissionalRepository = profissionalRepository;
        this.bloqueioRepository = bloqueioRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.relogio = relogio;
        this.zona = zona;
    }

    public record AvaliacaoHorario(boolean disponivel, boolean conflito, String motivo) {
        static AvaliacaoHorario livre() {
            return new AvaliacaoHorario(true, false, null);
        }

        static AvaliacaoHorario indisponivel(String motivo) {
            return new AvaliacaoHorario(false, false, motivo);
        }

        static AvaliacaoHorario ocupado(String motivo) {
            return new AvaliacaoHorario(false, true, motivo);
        }
    }

    @Transactional(readOnly = true)
    public DisponibilidadeResponse consultar(LocalDate data, UUID procedimentoId, UUID profissionalId) {
        if (data.isBefore(LocalDate.now(relogio))) {
            throw new RegraDeNegocioException("Não é possível consultar disponibilidade em datas passadas.");
        }
        Procedimento procedimento = buscarProcedimento(procedimentoId);
        Profissional profissional = buscarProfissional(profissionalId);

        OffsetDateTime agora = OffsetDateTime.now(relogio);
        List<BloqueioAgenda> bloqueios = bloqueioRepository.findByDataBetween(data, data);
        OffsetDateTime inicioDia = data.atStartOfDay(zona).toOffsetDateTime();
        OffsetDateTime fimDia = data.plusDays(1).atStartOfDay(zona).toOffsetDateTime();
        List<Agendamento> agendamentos = agendamentoRepository
            .findByProfissionalIdAndStatusAndDataHoraInicioBetween(
                profissional.getId(), StatusAgendamento.PROXIMA, inicioDia, fimDia);

        String motivoFechamento = motivoFechamentoDoDia(data, bloqueios, profissional.getId());

        List<DisponibilidadeResponse.TurnoDisponibilidade> turnos =
            GradeExpediente.sessoesDoDia(data).stream()
                .map(sessao -> {
                    List<DisponibilidadeResponse.HorarioDisponivel> horarios =
                        GradeExpediente.horariosDaSessao(sessao, procedimento.getDuracaoMinutos()).stream()
                            .map(hora -> {
                                AvaliacaoHorario avaliacao = avaliar(data, hora,
                                    procedimento.getDuracaoMinutos(), profissional.getId(),
                                    agora, bloqueios, agendamentos);
                                return new DisponibilidadeResponse.HorarioDisponivel(
                                    hora.toString(), avaliacao.disponivel(), avaliacao.motivo());
                            })
                            .toList();
                    return new DisponibilidadeResponse.TurnoDisponibilidade(sessao.periodo(), horarios);
                })
                .toList();

        return new DisponibilidadeResponse(data, motivoFechamento != null, motivoFechamento, turnos);
    }

    /** Avaliação usada também no agendamento, garantindo a mesma regra de horário e duração. */
    public AvaliacaoHorario avaliarHorario(LocalDate data, LocalTime hora, Procedimento procedimento,
                                           Profissional profissional) {
        if (data.isBefore(LocalDate.now(relogio))) {
            return AvaliacaoHorario.indisponivel("Não é possível agendar em data passada.");
        }
        List<BloqueioAgenda> bloqueios = bloqueioRepository.findByDataBetween(data, data);
        OffsetDateTime inicioDia = data.atStartOfDay(zona).toOffsetDateTime();
        OffsetDateTime fimDia = data.plusDays(1).atStartOfDay(zona).toOffsetDateTime();
        List<Agendamento> agendamentos = agendamentoRepository
            .findByProfissionalIdAndStatusAndDataHoraInicioBetween(
                profissional.getId(), StatusAgendamento.PROXIMA, inicioDia, fimDia);
        return avaliar(data, hora, procedimento.getDuracaoMinutos(), profissional.getId(),
            OffsetDateTime.now(relogio), bloqueios, agendamentos);
    }

    private AvaliacaoHorario avaliar(LocalDate data, LocalTime hora, int duracaoMinutos,
                                     UUID profissionalId, OffsetDateTime agora,
                                     List<BloqueioAgenda> bloqueios, List<Agendamento> agendamentos) {
        if (GradeExpediente.estaFechado(data)) {
            return AvaliacaoHorario.indisponivel("Domingo: clínica fechada.");
        }
        if (GradeExpediente.sessaoDoHorario(data, hora) == null) {
            return AvaliacaoHorario.indisponivel("Fora do expediente (pausa das 12h às 14h).");
        }
        if (!GradeExpediente.cabeNaSessao(data, hora, duracaoMinutos)) {
            return AvaliacaoHorario.indisponivel(
                "Este procedimento precisa terminar até o fechamento do turno.");
        }
        OffsetDateTime inicio = LocalDateTime.of(data, hora).atZone(zona).toOffsetDateTime();
        OffsetDateTime fim = inicio.plusMinutes(duracaoMinutos);
        if (!inicio.isAfter(agora)) {
            return AvaliacaoHorario.indisponivel("Horário já passou.");
        }
        for (BloqueioAgenda bloqueio : bloqueios) {
            boolean afeta = bloqueio.getProfissional() == null
                || (bloqueio.getProfissional().getId() != null
                    && bloqueio.getProfissional().getId().equals(profissionalId));
            if (afeta) {
                String alvo = bloqueio.getProfissional() == null ? "A clínica" : "O profissional";
                return AvaliacaoHorario.indisponivel(alvo + " está indisponível: " + bloqueio.getMotivo() + ".");
            }
        }
        boolean ocupado = agendamentos.stream().anyMatch(a -> a.sobrepoe(inicio, fim));
        if (ocupado) {
            return AvaliacaoHorario.ocupado("Este horário já foi reservado. Escolha outro.");
        }
        return AvaliacaoHorario.livre();
    }

    private String motivoFechamentoDoDia(LocalDate data, List<BloqueioAgenda> bloqueios,
                                         UUID profissionalId) {
        if (GradeExpediente.estaFechado(data)) {
            return "Domingo: clínica fechada.";
        }
        for (BloqueioAgenda bloqueio : bloqueios) {
            boolean afeta = bloqueio.getProfissional() == null
                || (bloqueio.getProfissional().getId() != null
                    && bloqueio.getProfissional().getId().equals(profissionalId));
            if (afeta) {
                return "Agenda bloqueada: " + bloqueio.getMotivo() + ".";
            }
        }
        return null;
    }

    public Procedimento buscarProcedimento(UUID id) {
        return procedimentoRepository.findById(id)
            .filter(Procedimento::isAtivo)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Procedimento não encontrado."));
    }

    public Profissional buscarProfissional(UUID id) {
        return profissionalRepository.findById(id)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Profissional não encontrado."));
    }
}
