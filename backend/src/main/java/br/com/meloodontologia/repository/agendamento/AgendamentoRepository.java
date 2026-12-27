package br.com.meloodontologia.repository.agendamento;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import br.com.meloodontologia.domain.profissional.Profissional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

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

    @Query("""
        select distinct a.profissional from Agendamento a
        where a.paciente.id = :pacienteId
        order by a.profissional.nomeExibicao asc
        """)
    List<Profissional> buscarProfissionaisDoPaciente(@Param("pacienteId") UUID pacienteId);

    @Query("""
        select distinct a.profissional from Agendamento a
        where a.paciente.id = :pacienteId
          and a.status in :status
        order by a.profissional.nomeExibicao asc
        """)
    List<Profissional> buscarProfissionaisDoPacientePorStatus(@Param("pacienteId") UUID pacienteId,
                                                              @Param("status") List<StatusAgendamento> status);

    boolean existsByPacienteIdAndProfissionalId(UUID pacienteId, UUID profissionalId);
}
