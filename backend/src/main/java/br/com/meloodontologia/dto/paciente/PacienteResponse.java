package br.com.meloodontologia.dto.paciente;

import br.com.meloodontologia.dto.agendamento.AgendamentoResponse;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

public record PacienteResponse(
    UUID id,
    String nome,
    String cpf,
    String telefone,
    String email,
    LocalDate dataNascimento,
    boolean primeiraConsulta,
    String preferenciaConforto,
    String alergias,
    List<AgendamentoResponse> consultas,
    List<RelatorioResponse> relatorios
) {
}
