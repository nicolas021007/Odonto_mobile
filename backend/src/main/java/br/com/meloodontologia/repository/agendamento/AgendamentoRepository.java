package br.com.meloodontologia.repository.agendamento;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

public interface AgendamentoRepository extends JpaRepository<Agendamento, UUID> {

    @EntityGraph(attributePaths = {"paciente", "profissional", "procedimento"})
    List<Agendamento> findByPacienteIdOrderByDataHoraInicioAsc(UUID pacienteId);

    @EntityGraph(attributePaths = {"paciente", "profissional", "procedimento"})
    List<Agendamento> findByProfissionalIdAndStatusAndDataHoraInicioBetween(
        UUID profissionalId, StatusAgendamento status, OffsetDateTime inicio, OffsetDateTime fim);

    @EntityGraph(attributePaths = {"paciente", "profissional", "procedimento"})
    List<Agendamento> findByStatusOrderByDataHoraInicioAsc(StatusAgendamento status);

    @EntityGraph(attributePaths = {"paciente", "profissional", "procedimento"})
    List<Agendamento> findByProfissionalIdOrderByDataHoraInicioAsc(UUID profissionalId);

    @EntityGraph(attributePaths = {"paciente", "profissional", "procedimento"})
    List<Agendamento> findByProfissionalIdAndStatusOrderByDataHoraInicioAsc(
        UUID profissionalId, StatusAgendamento status);

    @EntityGraph(attributePaths = {"paciente", "profissional", "procedimento"})
    List<Agendamento> findByProfissionalIdAndDataHoraInicioBetween(
        UUID profissionalId, OffsetDateTime inicio, OffsetDateTime fim);
}
