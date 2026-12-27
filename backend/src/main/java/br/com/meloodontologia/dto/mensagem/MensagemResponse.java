package br.com.meloodontologia.dto.mensagem;

import java.time.OffsetDateTime;
import java.util.UUID;

public record MensagemResponse(
    UUID id,
    String remetente,
    String texto,
    OffsetDateTime enviadaEm,
    UUID profissionalId,
    String nomeProfissional
) {
}
