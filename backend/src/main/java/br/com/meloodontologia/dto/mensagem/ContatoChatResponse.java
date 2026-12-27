package br.com.meloodontologia.dto.mensagem;

import java.util.UUID;

public record ContatoChatResponse(
    UUID profissionalId,
    String nome,
    String nomeExibicao,
    String especialidade
) {
}
