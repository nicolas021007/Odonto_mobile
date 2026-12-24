package br.com.meloodontologia.dto.clinica;

public record ClinicaResponse(
    String nome,
    String endereco,
    String horarioFuncionamento,
    String telefone,
    String email,
    Integer duracaoPadraoMinutos
) {
}
