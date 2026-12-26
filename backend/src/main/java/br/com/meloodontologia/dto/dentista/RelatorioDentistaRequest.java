package br.com.meloodontologia.dto.dentista;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record RelatorioDentistaRequest(
    @NotNull(message = "Selecione o paciente.")
    UUID pacienteId,

    @NotBlank(message = "Informe o título do relatório.")
    @Size(max = 200, message = "O título deve ter no máximo 200 caracteres.")
    String titulo,

    @NotBlank(message = "Informe o resumo clínico.")
    @Size(max = 4000, message = "O resumo deve ter no máximo 4000 caracteres.")
    String resumo,

    LocalDate dataRelatorio
) {
}
