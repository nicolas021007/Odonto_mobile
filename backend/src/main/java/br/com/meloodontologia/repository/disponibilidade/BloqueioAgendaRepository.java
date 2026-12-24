package br.com.meloodontologia.repository.disponibilidade;

import br.com.meloodontologia.domain.disponibilidade.BloqueioAgenda;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public interface BloqueioAgendaRepository extends JpaRepository<BloqueioAgenda, UUID> {

    @EntityGraph(attributePaths = "profissional")
    List<BloqueioAgenda> findByDataBetween(LocalDate inicio, LocalDate fim);

    boolean existsByData(LocalDate data);
}
