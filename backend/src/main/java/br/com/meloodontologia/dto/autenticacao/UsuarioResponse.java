package br.com.meloodontologia.dto.autenticacao;

import br.com.meloodontologia.domain.usuario.PerfilUsuario;

import java.util.UUID;

public record UsuarioResponse(
    UUID id,
    String email,
    PerfilUsuario perfil
) {
}
