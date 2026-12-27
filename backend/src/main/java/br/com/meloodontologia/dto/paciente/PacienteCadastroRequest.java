package br.com.meloodontologia.dto.paciente;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record PacienteCadastroRequest(
    @NotBlank(message = "Informe seu nome completo.")
    @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres.")
    String nome,

    @NotBlank(message = "Informe seu CPF.")
    @Pattern(regexp = "\\d{3}\\.\\d{3}\\.\\d{3}-\\d{2}", message = "Informe o CPF no formato 000.000.000-00.")
    String cpf,

    @NotBlank(message = "Informe seu telefone.")
    @Size(max = 20, message = "O telefone deve ter no máximo 20 caracteres.")
    String telefone,

    @NotNull(message = "Informe sua data de nascimento.")
    LocalDate dataNascimento,

    boolean primeiraConsulta,

    @Size(max = 255, message = "A preferência de conforto deve ter no máximo 255 caracteres.")
    String preferenciaConforto,

    @Size(max = 1000, message = "As alergias devem ter no máximo 1000 caracteres.")
    String alergias
) {
}
