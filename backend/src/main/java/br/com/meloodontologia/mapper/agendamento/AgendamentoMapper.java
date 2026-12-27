package br.com.meloodontologia.mapper.agendamento;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.dto.agendamento.AgendamentoResponse;
import org.springframework.stereotype.Component;

@Component
public class AgendamentoMapper {

    public AgendamentoResponse paraResponse(Agendamento agendamento) {
        return new AgendamentoResponse(
            agendamento.getId(),
            agendamento.getDataHoraInicio(),
            agendamento.getDataHoraFim(),
            agendamento.getDuracaoMinutos(),
            agendamento.getStatus().name(),
            agendamento.getObservacoes(),
            agendamento.getProcedimento().getTitulo(),
            agendamento.getProcedimento().getSelo(),
            agendamento.getProfissional().getNomeExibicao(),
            agendamento.getProfissional().getCro()
        );
    }
}
