package br.com.meloodontologia.repository.relatorio;

import br.com.meloodontologia.domain.relatorio.Relatorio;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface RelatorioRepository extends JpaRepository<Relatorio, UUID> {

    @EntityGraph(attributePaths = "profissional")
    List<Relatorio> findByPacienteIdOrderByDataRelatorioDesc(UUID pacienteId);

    @EntityGraph(attributePaths = {"paciente", "profissional"})
    List<Relatorio> findByProfissionalIdOrderByDataRelatorioDesc(UUID profissionalId);
}
