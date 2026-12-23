package br.com.meloodontologia.mapper.usuario;

import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.dto.autenticacao.UsuarioResponse;
import org.springframework.stereotype.Component;

@Component
public class UsuarioMapper {

    public UsuarioResponse paraResponse(Usuario usuario) {
        return new UsuarioResponse(usuario.getId(), usuario.getEmail(), usuario.getPerfil());
    }
}
