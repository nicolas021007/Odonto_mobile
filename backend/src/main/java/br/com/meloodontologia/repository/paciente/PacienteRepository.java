package br.com.meloodontologia.repository.paciente;

import br.com.meloodontologia.domain.paciente.Paciente;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PacienteRepository extends JpaRepository<Paciente, UUID> {

    Optional<Paciente> findByUsuarioId(UUID usuarioId);

    boolean existsByUsuarioId(UUID usuarioId);

    boolean existsByCpf(String cpf);

    @Query("""
        select distinct p from Paciente p
        left join Agendamento a on a.paciente = p
        left join Relatorio r on r.paciente = p
        where (a.profissional.id = :profissionalId
            or r.profissional.id = :profissionalId
            or p.criadoPorProfissional.id = :profissionalId)
          and (:busca is null or :busca = ''
            or lower(p.nome) like lower(concat('%', :busca, '%'))
            or lower(coalesce(p.alergias, '')) like lower(concat('%', :busca, '%')))
        order by p.nome asc
        """)
    List<Paciente> buscarDoProfissional(@Param("profissionalId") UUID profissionalId,
                                        @Param("busca") String busca);

    @Query("""
        select count(distinct p) from Paciente p
        left join Agendamento a on a.paciente = p
        left join Relatorio r on r.paciente = p
        where p.id = :pacienteId
          and (a.profissional.id = :profissionalId
            or r.profissional.id = :profissionalId
            or p.criadoPorProfissional.id = :profissionalId)
        """)
    long contarDoProfissional(@Param("pacienteId") UUID pacienteId,
                              @Param("profissionalId") UUID profissionalId);
}
