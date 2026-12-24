package br.com.meloodontologia.mapper.profissional;

import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.profissional.ProfissionalResponse;
import org.springframework.stereotype.Component;

@Component
public class ProfissionalMapper {

    public ProfissionalResponse paraResponse(Profissional profissional) {
        return new ProfissionalResponse(
            profissional.getId(),
            profissional.getNome(),
            profissional.getNomeExibicao(),
            profissional.getCro(),
            profissional.getEspecialidade(),
            profissional.getAbordagem()
        );
    }
}
