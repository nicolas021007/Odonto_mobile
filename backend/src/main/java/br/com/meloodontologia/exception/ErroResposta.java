package br.com.meloodontologia.exception;

import java.time.OffsetDateTime;
import java.util.List;

public record ErroResposta(
    OffsetDateTime timestamp,
    int status,
    String erro,
    String mensagem,
    String caminho,
    List<ErroCampo> campos
) {
    public ErroResposta(int status, String erro, String mensagem, String caminho) {
        this(OffsetDateTime.now(), status, erro, mensagem, caminho, List.of());
    }

    public ErroResposta(int status, String erro, String mensagem, String caminho, List<ErroCampo> campos) {
        this(OffsetDateTime.now(), status, erro, mensagem, caminho, campos == null ? List.of() : campos);
    }

    public record ErroCampo(String campo, String mensagem) {
    }
}
