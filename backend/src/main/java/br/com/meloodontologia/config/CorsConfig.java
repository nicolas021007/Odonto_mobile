package br.com.meloodontologia.config;

import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import java.util.List;

@Configuration
@EnableConfigurationProperties(PropriedadesAplicacao.class)
public class CorsConfig implements WebMvcConfigurer {

    private final PropriedadesAplicacao propriedades;

    public CorsConfig(PropriedadesAplicacao propriedades) {
        this.propriedades = propriedades;
    }

    @Override
    public void addCorsMappings(CorsRegistry registry) {
        List<String> origens = propriedades.getCors().getOrigensPermitidas();
        if (origens == null || origens.isEmpty()) {
            return; // Sem origens configuradas = sem CORS cross-origin (mais seguro).
        }
        registry.addMapping("/api/**")
            .allowedOrigins(origens.toArray(String[]::new))
            .allowedMethods("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS")
            .allowedHeaders("Content-Type", "X-XSRF-TOKEN", "Accept")
            .allowCredentials(true)
            .maxAge(3600);
    }
}
