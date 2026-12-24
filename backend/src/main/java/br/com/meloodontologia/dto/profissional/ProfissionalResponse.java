package br.com.meloodontologia.dto.profissional;

import java.util.UUID;

public record ProfissionalResponse(
    UUID id,
    String nome,
    String nomeExibicao,
    String cro,
    String especialidade,
    String abordagem
) {
}
