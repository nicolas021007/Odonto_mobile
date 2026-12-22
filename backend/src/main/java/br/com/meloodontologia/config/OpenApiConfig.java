package br.com.meloodontologia.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI openAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Melo Odontologia API")
                .description("API do sistema de agendamento e gestão da clínica Melo Odontologia.")
                .version("v1"));
    }
}
