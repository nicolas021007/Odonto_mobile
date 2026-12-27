package br.com.meloodontologia.repository.profissional;

import br.com.meloodontologia.domain.profissional.Profissional;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ProfissionalRepository extends JpaRepository<Profissional, UUID> {

    List<Profissional> findAllByOrderByCroAsc();

    Optional<Profissional> findByUsuarioId(UUID usuarioId);

    boolean existsByCro(String cro);
}
