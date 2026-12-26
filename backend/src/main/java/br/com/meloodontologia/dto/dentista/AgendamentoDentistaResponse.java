package br.com.meloodontologia.dto.dentista;

import java.time.OffsetDateTime;
import java.util.UUID;

public record AgendamentoDentistaResponse(
    UUID id,
    OffsetDateTime dataHoraInicio,
    OffsetDateTime dataHoraFim,
    Integer duracaoMinutos,
    String status,
    String observacoes,
    UUID pacienteId,
    String pacienteNome,
    UUID procedimentoId,
    String procedimentoTitulo,
    String procedimentoSelo,
    UUID profissionalId,
    String profissionalNomeExibicao,
    String profissionalCro
) {
}
