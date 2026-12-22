package br.com.meloodontologia.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    /**
     * Configuração mínima da Fase 1.
     * ATENÇÃO: será endurecida na Fase 2 (CSRF, cookie HttpOnly/Secure/SameSite,
     * autorização por perfil, verificação de propriedade, rate limit, cabeçalhos).
     */
    @Bean
    public SecurityFilterChain filtroDeSeguranca(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable()) // Fase 1: sem fluxo de autenticação; Fase 2 habilita CSRF para SPA
            .sessionManagement(sessao -> sessao.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/actuator/health/**", "/actuator/info").permitAll()
                .requestMatchers("/actuator/**").denyAll()
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                .anyRequest().permitAll() // Fase 1: sem endpoints de negócio; Fase 2 restringe por perfil
            )
            .httpBasic(Customizer.withDefaults());

        return http.build();
    }
}
