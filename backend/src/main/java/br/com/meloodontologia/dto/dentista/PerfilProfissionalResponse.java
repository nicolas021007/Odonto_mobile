package br.com.meloodontologia.dto.dentista;

import java.util.UUID;

public record PerfilProfissionalResponse(
    UUID profissionalId,
    String nome,
    String nomeExibicao,
    String cro,
    String especialidade,
    String abordagem,
    UUID clinicaId,
    String clinicaNome,
    String endereco,
    String horarioFuncionamento,
    String telefone,
    String email,
    Integer duracaoPadraoMinutos
) {
}
