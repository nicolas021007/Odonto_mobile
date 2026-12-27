package br.com.meloodontologia.service.autenticacao;

import br.com.meloodontologia.config.PropriedadesAplicacao;
import br.com.meloodontologia.domain.usuario.SessaoUsuario;
import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.repository.usuario.SessaoUsuarioRepository;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Optional;
import java.util.UUID;

@Service
public class SessaoService {

    private static final SecureRandom GERADOR = new SecureRandom();

    private final SessaoUsuarioRepository sessaoRepository;
    private final PropriedadesAplicacao propriedades;
    private final Clock relogio;

    public SessaoService(SessaoUsuarioRepository sessaoRepository, PropriedadesAplicacao propriedades,
                         Clock relogio) {
        this.sessaoRepository = sessaoRepository;
        this.propriedades = propriedades;
        this.relogio = relogio;
    }

    public void criarSessao(Usuario usuario, HttpServletResponse resposta) {
        byte[] bytes = new byte[32];
        GERADOR.nextBytes(bytes);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        OffsetDateTime agora = OffsetDateTime.now(relogio);
        long minutos = propriedades.getSeguranca().getExpiracaoSessaoMinutos();

        SessaoUsuario sessao = new SessaoUsuario(
            UUID.randomUUID(),
            usuario,
            hashSha256(token),
            agora,
            agora.plusMinutes(minutos)
        );
        sessaoRepository.save(sessao);

        String nomeCookie = propriedades.getSeguranca().isCookieSeguro()
            ? "__Host-" + propriedades.getSeguranca().getNomeCookie()
            : propriedades.getSeguranca().getNomeCookie();

        ResponseCookie cookie = ResponseCookie.from(nomeCookie, token)
            .httpOnly(true)
            .secure(propriedades.getSeguranca().isCookieSeguro())
            .sameSite("Lax")
            .path("/")
            .maxAge(Duration.ofMinutes(minutos))
            .build();
        resposta.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
    }

    public Optional<Usuario> buscarUsuarioPorCookie(HttpServletRequest requisicao) {
        String token = lerCookie(requisicao, nomeCookie());
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        return sessaoRepository.findByTokenHash(hashSha256(token))
            .filter(sessao -> sessao.estaAtiva(OffsetDateTime.now(relogio)))
            .map(SessaoUsuario::getUsuario)
            .filter(Usuario::isAtivo);
    }

    public void invalidarSessaoAtual(HttpServletRequest requisicao, HttpServletResponse resposta) {
        String token = lerCookie(requisicao, nomeCookie());
        if (token != null) {
            sessaoRepository.findByTokenHash(hashSha256(token))
                .ifPresent(sessao -> {
                    sessao.invalidar(OffsetDateTime.now(relogio));
                    sessaoRepository.save(sessao);
                });
        }
        ResponseCookie cookieExpirado = ResponseCookie.from(nomeCookie(), "")
            .httpOnly(true)
            .secure(propriedades.getSeguranca().isCookieSeguro())
            .sameSite("Lax")
            .path("/")
            .maxAge(0)
            .build();
        resposta.addHeader(HttpHeaders.SET_COOKIE, cookieExpirado.toString());
    }

    private String nomeCookie() {
        return propriedades.getSeguranca().isCookieSeguro()
            ? "__Host-" + propriedades.getSeguranca().getNomeCookie()
            : propriedades.getSeguranca().getNomeCookie();
    }

    private String lerCookie(HttpServletRequest requisicao, String nome) {
        Cookie[] cookies = requisicao.getCookies();
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (nome.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }

    private String hashSha256(String texto) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(texto.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException ex) {
            throw new IllegalStateException("Algoritmo de hash indisponível.", ex);
        }
    }
}
