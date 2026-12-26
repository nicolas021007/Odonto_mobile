package br.com.meloodontologia.dto.dentista;

import java.time.LocalDate;
import java.util.UUID;

public record PacienteDentistaResponse(
    UUID id,
    String nome,
    String telefone,
    String email,
    LocalDate dataNascimento,
    String preferenciaConforto,
    String alergias,
    String observacoesClinicas
) {
}
