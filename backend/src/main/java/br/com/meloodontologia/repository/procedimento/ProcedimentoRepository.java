package br.com.meloodontologia.repository.procedimento;

import br.com.meloodontologia.domain.procedimento.Procedimento;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ProcedimentoRepository extends JpaRepository<Procedimento, UUID> {

    List<Procedimento> findByAtivoTrueOrderByTituloAsc();
}
