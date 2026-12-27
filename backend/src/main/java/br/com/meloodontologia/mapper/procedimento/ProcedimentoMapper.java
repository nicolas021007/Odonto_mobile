package br.com.meloodontologia.mapper.procedimento;

import br.com.meloodontologia.domain.procedimento.Procedimento;
import br.com.meloodontologia.dto.procedimento.ProcedimentoResponse;
import org.springframework.stereotype.Component;

@Component
public class ProcedimentoMapper {

    public ProcedimentoResponse paraResponse(Procedimento procedimento) {
        return new ProcedimentoResponse(
            procedimento.getId(),
            procedimento.getTitulo(),
            procedimento.getDuracaoMinutos(),
            procedimento.getSelo(),
            procedimento.getDescricao(),
            procedimento.getDicaCuidado()
        );
    }
}
