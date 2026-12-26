package br.com.meloodontologia.dto.dentista;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.util.UUID;

public record AgendamentoDentistaRequest(
    @NotNull(message = "Selecione o paciente.")
    UUID pacienteId,

    @NotNull(message = "Selecione o procedimento.")
    UUID procedimentoId,

    UUID profissionalId,

    @NotNull(message = "Selecione a data.")
    LocalDate data,

    @NotBlank(message = "Selecione o horário.")
    @Pattern(regexp = "^([01]\\d|2[0-3]):[0-5]\\d$", message = "Informe um horário válido (HH:mm).")
    String horario,

    @Size(max = 500, message = "As observações devem ter no máximo 500 caracteres.")
    String observacoes
) {
}
