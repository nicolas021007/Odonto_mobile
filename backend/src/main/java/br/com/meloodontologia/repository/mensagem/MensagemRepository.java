package br.com.meloodontologia.repository.mensagem;

import br.com.meloodontologia.domain.mensagem.Mensagem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface MensagemRepository extends JpaRepository<Mensagem, UUID> {

    List<Mensagem> findByPacienteIdOrderByEnviadaEmAsc(UUID pacienteId);
}
