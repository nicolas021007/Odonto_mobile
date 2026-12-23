package br.com.meloodontologia.repository.usuario;

import br.com.meloodontologia.domain.usuario.SessaoUsuario;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface SessaoUsuarioRepository extends JpaRepository<SessaoUsuario, UUID> {

    @Override
    @EntityGraph(attributePaths = "usuario")
    Optional<SessaoUsuario> findById(UUID id);

    @EntityGraph(attributePaths = "usuario")
    Optional<SessaoUsuario> findByTokenHash(String tokenHash);
}
