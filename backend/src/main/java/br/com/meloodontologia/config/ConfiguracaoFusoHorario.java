package br.com.meloodontologia.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.time.Clock;
import java.time.ZoneId;

/** Fuso único da aplicação (America/Maceio) para "hoje", "data passada" e disponibilidade. */
@Configuration
public class ConfiguracaoFusoHorario {

    @Bean
    public ZoneId zoneIdAplicacao(@Value("${app.fuso-horario:America/Maceio}") String fuso) {
        return ZoneId.of(fuso);
    }

    @Bean
    public Clock relogioAplicacao(ZoneId zoneIdAplicacao) {
        return Clock.system(zoneIdAplicacao);
    }
}
