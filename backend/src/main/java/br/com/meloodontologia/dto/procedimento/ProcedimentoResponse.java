package br.com.meloodontologia.dto.procedimento;

import java.util.UUID;

public record ProcedimentoResponse(
    UUID id,
    String titulo,
    Integer duracaoMinutos,
    String selo,
    String descricao,
    String dicaCuidado
) {
}
