package br.com.meloodontologia.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.DeferredCsrfToken;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Padrão oficial do Spring Security para SPA: força a resolução do token CSRF
 * para que o CookieCsrfTokenRepository emita o cookie XSRF-TOKEN legível ao front.
 * Deve ser registrado logo após o CsrfFilter.
 */
public class CsrfCookieFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest requisicao, HttpServletResponse resposta,
                                    FilterChain filtro) throws ServletException, IOException {
        Object atributo = requisicao.getAttribute(CsrfToken.class.getName());
        if (atributo instanceof DeferredCsrfToken diferido) {
            diferido.get().getToken();
        } else if (atributo instanceof CsrfToken token) {
            token.getToken();
        }
        filtro.doFilter(requisicao, resposta);
    }
}
