package br.com.meloodontologia.dto.autenticacao;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CadastroDentistaRequest(
    @NotBlank(message = "Informe seu nome completo.")
    @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres.")
    String nome,

    @NotBlank(message = "Informe o nome de exibição.")
    @Size(max = 150, message = "O nome de exibição deve ter no máximo 150 caracteres.")
    String nomeExibicao,

    @NotBlank(message = "Informe o CRO.")
    @Size(max = 30, message = "O CRO deve ter no máximo 30 caracteres.")
    String cro,

    @NotBlank(message = "Informe a especialidade.")
    @Size(max = 150, message = "A especialidade deve ter no máximo 150 caracteres.")
    String especialidade,

    @NotBlank(message = "Informe seu e-mail.")
    @Email(message = "Informe um e-mail válido.")
    @Size(max = 255, message = "O e-mail deve ter no máximo 255 caracteres.")
    String email,

    @NotBlank(message = "Informe uma senha.")
    @Size(min = 8, max = 64, message = "A senha deve ter entre 8 e 64 caracteres.")
    String senha
) {
}
