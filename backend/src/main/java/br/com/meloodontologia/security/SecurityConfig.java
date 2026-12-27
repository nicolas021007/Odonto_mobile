package br.com.meloodontologia.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;
import org.springframework.security.web.authentication.AnonymousAuthenticationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    @Bean
    public PasswordEncoder codificadorDeSenha() {
        return new BCryptPasswordEncoder(12);
    }

    @Bean
    public SecurityFilterChain filtroDeSeguranca(HttpSecurity http,
                                                 UsuarioDetailsService usuarioDetailsService,
                                                 SessaoAutenticacaoFilter sessaoAutenticacaoFilter) throws Exception {
        // Token CSRF não-XOR: o valor do header X-XSRF-TOKEN é igual ao do cookie XSRF-TOKEN.
        CsrfTokenRequestAttributeHandler manipuladorCsrf = new CsrfTokenRequestAttributeHandler();
        manipuladorCsrf.setCsrfRequestAttributeName(null);

        http
            .userDetailsService(usuarioDetailsService)
            .sessionManagement(sessao -> sessao.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .csrf(csrf -> csrf
                .csrfTokenRepository(CookieCsrfTokenRepository.withHttpOnlyFalse())
                .csrfTokenRequestHandler(manipuladorCsrf))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()
                .requestMatchers("/actuator/**").denyAll()
                .requestMatchers("/api/autenticacao/entrar", "/api/autenticacao/cadastro", "/api/autenticacao/cadastro-dentista").permitAll()
                .requestMatchers("/swagger-ui/**", "/swagger-ui.html").denyAll()
                .anyRequest().authenticated()
            )
            .exceptionHandling(tratamento -> tratamento
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)))
            .formLogin(form -> form.disable())
            .httpBasic(basic -> basic.disable())
            .addFilterBefore(sessaoAutenticacaoFilter, AnonymousAuthenticationFilter.class)
            .addFilterAfter(new CsrfCookieFilter(), CsrfFilter.class);

        return http.build();
    }
}
