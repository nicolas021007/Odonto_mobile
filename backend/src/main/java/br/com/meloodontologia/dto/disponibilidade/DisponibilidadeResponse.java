package br.com.meloodontologia.dto.disponibilidade;

import java.time.LocalDate;
import java.util.List;

public record DisponibilidadeResponse(
    LocalDate data,
    boolean fechado,
    String motivoFechamento,
    List<TurnoDisponibilidade> turnos
) {
    public record TurnoDisponibilidade(
        String periodo,
        List<HorarioDisponivel> horarios
    ) {
    }

    public record HorarioDisponivel(
        String horario,
        boolean disponivel,
        String motivoIndisponibilidade
    ) {
    }
}
