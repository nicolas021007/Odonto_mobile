package br.com.meloodontologia.security;

import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.service.autenticacao.SessaoService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/**
 * Lê o cookie de sessão, calcula SHA-256 do token, busca em sessoes_usuario
 * (não expirada e não invalidada) e preenche o SecurityContext com o perfil do usuário.
 */
@Component
public class SessaoAutenticacaoFilter extends OncePerRequestFilter {

    private final SessaoService sessaoService;

    public SessaoAutenticacaoFilter(SessaoService sessaoService) {
        this.sessaoService = sessaoService;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest requisicao, HttpServletResponse resposta,
                                    FilterChain filtro) throws ServletException, IOException {
        try {
            Optional<Usuario> possivelUsuario = sessaoService.buscarUsuarioPorCookie(requisicao);
            if (possivelUsuario.isPresent() && SecurityContextHolder.getContext().getAuthentication() == null) {
                Usuario usuario = possivelUsuario.get();
                var autenticacao = new UsernamePasswordAuthenticationToken(
                    usuario.getEmail(),
                    null,
                    List.of(new SimpleGrantedAuthority(UsuarioDetailsService.papelDe(usuario.getPerfil())))
                );
                SecurityContextHolder.getContext().setAuthentication(autenticacao);
            }
            filtro.doFilter(requisicao, resposta);
        } finally {
            SecurityContextHolder.clearContext();
        }
    }
}
