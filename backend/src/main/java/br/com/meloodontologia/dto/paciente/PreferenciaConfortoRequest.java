package br.com.meloodontologia.dto.paciente;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PreferenciaConfortoRequest(
    @NotBlank(message = "Escolha uma preferência de conforto.")
    @Size(max = 255, message = "A preferência deve ter no máximo 255 caracteres.")
    String preferencia
) {
}
