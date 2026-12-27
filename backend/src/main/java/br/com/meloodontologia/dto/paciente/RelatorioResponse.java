package br.com.meloodontologia.dto.paciente;

import java.time.LocalDate;
import java.util.UUID;

public record RelatorioResponse(
    UUID id,
    String titulo,
    LocalDate dataRelatorio,
    String profissionalNome,
    String resumo
) {
}
