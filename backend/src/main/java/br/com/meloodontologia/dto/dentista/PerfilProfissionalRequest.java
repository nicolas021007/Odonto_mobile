package br.com.meloodontologia.dto.dentista;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record PerfilProfissionalRequest(
    @NotBlank(message = "Informe o nome completo.")
    @Size(max = 150, message = "O nome deve ter no máximo 150 caracteres.")
    String nome,

    @NotBlank(message = "Informe o nome de exibição / atendimento.")
    @Size(max = 150, message = "O nome de exibição deve ter no máximo 150 caracteres.")
    String nomeExibicao,

    @NotBlank(message = "Informe o registro CRO.")
    @Size(max = 30, message = "O CRO deve ter no máximo 30 caracteres.")
    String cro,

    @NotBlank(message = "Informe a especialidade.")
    @Size(max = 150, message = "A especialidade deve ter no máximo 150 caracteres.")
    String especialidade,

    @Size(max = 1000, message = "A abordagem deve ter no máximo 1000 caracteres.")
    String abordagem,

    @NotBlank(message = "Informe o nome do consultório.")
    @Size(max = 150, message = "O nome do consultório deve ter no máximo 150 caracteres.")
    String clinicaNome,

    @NotBlank(message = "Informe o endereço do consultório.")
    @Size(max = 255, message = "O endereço deve ter no máximo 255 caracteres.")
    String endereco,

    @NotBlank(message = "Informe o horário de atendimento.")
    @Size(max = 150, message = "O horário de atendimento deve ter no máximo 150 caracteres.")
    String horarioFuncionamento,

    @NotBlank(message = "Informe o telefone / contato.")
    @Size(max = 20, message = "O telefone deve ter no máximo 20 caracteres.")
    String telefone,

    @NotBlank(message = "Informe o e-mail.")
    @Email(message = "Informe um e-mail válido.")
    @Size(max = 255, message = "O e-mail deve ter no máximo 255 caracteres.")
    String email,

    @NotNull(message = "Informe a duração padrão da consulta.")
    @Min(value = 15, message = "A duração padrão deve ser de pelo menos 15 minutos.")
    @Max(value = 120, message = "A duração padrão deve ser de no máximo 120 minutos.")
    Integer duracaoPadraoMinutos
) {
}
