package br.com.meloodontologia.dto.dentista;

import java.time.LocalDate;
import java.util.UUID;

public record RelatorioDentistaResponse(
    UUID id,
    String titulo,
    LocalDate dataRelatorio,
    String resumo,
    UUID pacienteId,
    String pacienteNome,
    String profissionalNomeExibicao
) {
}
