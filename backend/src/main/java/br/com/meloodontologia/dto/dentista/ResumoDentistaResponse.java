package br.com.meloodontologia.dto.dentista;

import java.util.List;

public record ResumoDentistaResponse(
    int atendimentosNoMes,
    int totalPacientes,
    int proximas,
    int concluidas,
    List<AgendamentoDentistaResponse> proximosAtendimentos
) {
}
