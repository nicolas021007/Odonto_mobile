package br.com.meloodontologia.dto.mensagem;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MensagemRequest(
    @NotBlank(message = "Escreva uma mensagem.")
    @Size(max = 1000, message = "A mensagem deve ter no máximo 1000 caracteres.")
    String texto
) {
}
