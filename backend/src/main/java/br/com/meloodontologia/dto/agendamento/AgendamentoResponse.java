package br.com.meloodontologia.dto.agendamento;

import java.time.OffsetDateTime;
import java.util.UUID;

public record AgendamentoResponse(
    UUID id,
    OffsetDateTime dataHoraInicio,
    OffsetDateTime dataHoraFim,
    Integer duracaoMinutos,
    String status,
    String observacoes,
    String procedimentoTitulo,
    String procedimentoSelo,
    String profissionalNomeExibicao,
    String profissionalCro
) {
}
