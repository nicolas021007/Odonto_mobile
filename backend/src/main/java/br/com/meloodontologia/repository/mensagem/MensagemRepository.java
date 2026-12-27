package br.com.meloodontologia.repository.mensagem;

import br.com.meloodontologia.domain.mensagem.Mensagem;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.UUID;

public interface MensagemRepository extends JpaRepository<Mensagem, UUID> {

    @EntityGraph(attributePaths = {"profissional"})
    List<Mensagem> findByPacienteIdOrderByEnviadaEmAsc(UUID pacienteId);

    @Query("""
        select m from Mensagem m
        left join fetch m.profissional
        where m.paciente.id = :pacienteId
          and (m.profissional.id = :profissionalId or m.profissional is null)
        order by m.enviadaEm asc
        """)
    List<Mensagem> buscarConversa(@Param("pacienteId") UUID pacienteId,
                                  @Param("profissionalId") UUID profissionalId);
}
