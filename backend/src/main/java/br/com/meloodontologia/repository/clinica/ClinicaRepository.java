package br.com.meloodontologia.repository.clinica;

import br.com.meloodontologia.domain.clinica.Clinica;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface ClinicaRepository extends JpaRepository<Clinica, UUID> {

    Optional<Clinica> findFirstBy();
}
