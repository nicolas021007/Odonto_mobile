package br.com.meloodontologia.mapper.clinica;

import br.com.meloodontologia.domain.clinica.Clinica;
import br.com.meloodontologia.dto.clinica.ClinicaResponse;
import org.springframework.stereotype.Component;

@Component
public class ClinicaMapper {

    public ClinicaResponse paraResponse(Clinica clinica) {
        return new ClinicaResponse(
            clinica.getNome(),
            clinica.getEndereco(),
            clinica.getHorarioFuncionamento(),
            clinica.getTelefone(),
            clinica.getEmail(),
            clinica.getDuracaoPadraoMinutos()
        );
    }
}
