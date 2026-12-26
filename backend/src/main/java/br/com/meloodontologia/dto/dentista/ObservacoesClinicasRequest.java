package br.com.meloodontologia.dto.dentista;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ObservacoesClinicasRequest(
    @NotBlank(message = "Informe as observações clínicas.")
    @Size(max = 2000, message = "As observações clínicas devem ter no máximo 2000 caracteres.")
    String observacoes
) {
}
