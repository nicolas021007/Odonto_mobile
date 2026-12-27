package br.com.meloodontologia.dto.dentista;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record PacienteDentistaRequest(
    @NotBlank(message = "Informe o nome completo do paciente.")
    @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres.")
    String nome,

    @Pattern(regexp = "(\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2})?", message = "Informe o CPF no formato 000.000.000-00.")
    String cpf,

    @NotBlank(message = "Informe o telefone / WhatsApp.")
    @Size(max = 20, message = "O telefone deve ter no máximo 20 caracteres.")
    String telefone,

    @NotNull(message = "Informe a data de nascimento.")
    LocalDate dataNascimento,

    @NotBlank(message = "Informe as alergias ou restrições (ex.: Sem alergia).")
    @Size(max = 500, message = "As alergias devem ter no máximo 500 caracteres.")
    String alergias,

    @Size(max = 2000, message = "As observações clínicas devem ter no máximo 2000 caracteres.")
    String observacoesClinicas,

    @Size(max = 255, message = "A preferência de conforto deve ter no máximo 255 caracteres.")
    String preferenciaConforto
) {
}
