package br.com.meloodontologia.mapper.dentista;

import br.com.meloodontologia.domain.relatorio.Relatorio;
import br.com.meloodontologia.dto.dentista.RelatorioDentistaResponse;
import org.springframework.stereotype.Component;

@Component
public class RelatorioDentistaMapper {

    public RelatorioDentistaResponse paraResponse(Relatorio relatorio) {
        return new RelatorioDentistaResponse(
            relatorio.getId(),
            relatorio.getTitulo(),
            relatorio.getDataRelatorio(),
            relatorio.getResumo(),
            relatorio.getPaciente().getId(),
            relatorio.getPaciente().getNome(),
            relatorio.getProfissional().getNomeExibicao()
        );
    }
}
