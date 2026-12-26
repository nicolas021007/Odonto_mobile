package br.com.meloodontologia.mapper.dentista;

import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.dto.dentista.PacienteDentistaResponse;
import org.springframework.stereotype.Component;

@Component
public class PacienteDentistaMapper {

    public PacienteDentistaResponse paraResponse(Paciente paciente) {
        return new PacienteDentistaResponse(
            paciente.getId(),
            paciente.getNome(),
            paciente.getTelefone(),
            paciente.getEmail(),
            paciente.getDataNascimento(),
            paciente.getPreferenciaConforto(),
            paciente.getAlergias(),
            paciente.getObservacoesClinicas()
        );
    }
}
