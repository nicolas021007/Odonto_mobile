package br.com.meloodontologia.mapper.dentista;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.dto.dentista.AgendamentoDentistaResponse;
import org.springframework.stereotype.Component;

@Component
public class AgendamentoDentistaMapper {

    public AgendamentoDentistaResponse paraResponse(Agendamento agendamento) {
        return new AgendamentoDentistaResponse(
            agendamento.getId(),
            agendamento.getDataHoraInicio(),
            agendamento.getDataHoraFim(),
            agendamento.getDuracaoMinutos(),
            agendamento.getStatus().name(),
            agendamento.getObservacoes(),
            agendamento.getPaciente().getId(),
            agendamento.getPaciente().getNome(),
            agendamento.getProcedimento().getId(),
            agendamento.getProcedimento().getTitulo(),
            agendamento.getProcedimento().getSelo(),
            agendamento.getProfissional().getId(),
            agendamento.getProfissional().getNomeExibicao(),
            agendamento.getProfissional().getCro()
        );
    }
}
