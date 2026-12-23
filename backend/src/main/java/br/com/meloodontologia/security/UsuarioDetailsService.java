package br.com.meloodontologia.security;

import br.com.meloodontologia.domain.usuario.PerfilUsuario;
import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.repository.usuario.UsuarioRepository;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class UsuarioDetailsService implements UserDetailsService {

    private final UsuarioRepository usuarioRepository;

    public UsuarioDetailsService(UsuarioRepository usuarioRepository) {
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        Usuario usuario = usuarioRepository.findByEmail(email)
            .orElseThrow(() -> new UsernameNotFoundException("Usuário não encontrado."));
        return new User(
            usuario.getEmail(),
            usuario.getSenhaHash(),
            usuario.isAtivo(),
            true,
            true,
            true,
            List.of(new SimpleGrantedAuthority("ROLE_" + usuario.getPerfil().name()))
        );
    }

    public static String papelDe(PerfilUsuario perfil) {
        return "ROLE_" + perfil.name();
    }
}
