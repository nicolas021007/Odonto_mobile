package br.com.meloodontologia.controller.agendamento;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Fluxo real com PostgreSQL via Testcontainers, seed demo e conflito por duração. */
@SpringBootTest(properties = {
    "MELO_DEMO_SENHA_DENTISTA=SenhaDemo123!",
    "MELO_DEMO_SENHA_PACIENTE=SenhaDemo123!"
})
@AutoConfigureMockMvc
@Testcontainers
class AgendamentoIntegracaoTest {

    private static final ZoneId FUSO = ZoneId.of("America/Maceio");

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper mapeadorJson;

    private Cookie cookieSessao;
    private Cookie cookieXsrf;

    @BeforeEach
    void autenticarPacienteDemo() throws Exception {
        MvcResult inicio = mockMvc.perform(get("/api/autenticacao/me"))
            .andExpect(status().isUnauthorized())
            .andReturn();
        cookieXsrf = inicio.getResponse().getCookie("XSRF-TOKEN");
        assertNotNull(cookieXsrf);

        MvcResult entrada = mockMvc.perform(post("/api/autenticacao/entrar")
                .cookie(cookieXsrf)
                .header("X-XSRF-TOKEN", cookieXsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"paciente@demo.meloodontologia.com\",\"senha\":\"SenhaDemo123!\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.perfil").value("PACIENTE"))
            .andReturn();
        cookieSessao = entrada.getResponse().getCookie("melo_sessao");
        assertNotNull(cookieSessao);
    }

    @Test
    void dadosDeReferenciaPerfilMensagensEDisponibilidadeVemDaApi() throws Exception {
        mockMvc.perform(autenticado(get("/api/procedimentos")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].titulo").value("Avaliação & Check-up Preventivo"))
            .andExpect(jsonPath("$.length()").value(5));

        mockMvc.perform(autenticado(get("/api/profissionais")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].nomeExibicao").value("Dr. Melo"))
            .andExpect(jsonPath("$.length()").value(2));

        mockMvc.perform(autenticado(get("/api/clinica")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nome").value("Melo Odontologia"))
            .andExpect(jsonPath("$.telefone").value("(79) 99880-2841"));

        mockMvc.perform(autenticado(get("/api/pacientes/me")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nome").value("Lucas Andrade"))
            .andExpect(jsonPath("$.consultas.length()", greaterThanOrEqualTo(2)))
            .andExpect(jsonPath("$.relatorios.length()").value(1));

        mockMvc.perform(autenticado(get("/api/mensagens")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()", greaterThanOrEqualTo(2)));

        JsonNode procedimentos = mapeadorJson.readTree(
            mockMvc.perform(autenticado(get("/api/procedimentos")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        JsonNode profissionais = mapeadorJson.readTree(
            mockMvc.perform(autenticado(get("/api/profissionais")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());

        LocalDate domingo = LocalDate.now(FUSO);
        while (domingo.getDayOfWeek() != DayOfWeek.SUNDAY) {
            domingo = domingo.plusDays(1);
        }
        mockMvc.perform(autenticado(get("/api/disponibilidade")
                .param("data", domingo.toString())
                .param("procedimentoId", procedimentos.get(0).get("id").asText())
                .param("profissionalId", profissionais.get(0).get("id").asText())))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.fechado").value(true))
            .andExpect(jsonPath("$.turnos.length()").value(0));
    }

    @Test
    void conflitoConsideraDuracaoDoProcedimentoEHorarioLivreEAceito() throws Exception {
        JsonNode agendamentos = mapeadorJson.readTree(
            mockMvc.perform(autenticado(get("/api/agendamentos")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        JsonNode proxima = null;
        for (JsonNode item : agendamentos) {
            if ("PROXIMA".equals(item.get("status").asText())) {
                proxima = item;
                break;
            }
        }
        assertNotNull(proxima, "Seed deve criar uma consulta futura");

        OffsetDateTime inicioExistente = OffsetDateTime.parse(proxima.get("dataHoraInicio").asText())
            .atZoneSameInstant(FUSO).toOffsetDateTime();
        LocalDate data = inicioExistente.toLocalDate();
        LocalTime hora = inicioExistente.toLocalTime();
        assertEquals(LocalTime.of(9, 30), hora);

        JsonNode procedimentos = mapeadorJson.readTree(
            mockMvc.perform(autenticado(get("/api/procedimentos")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        JsonNode profissionais = mapeadorJson.readTree(
            mockMvc.perform(autenticado(get("/api/profissionais")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        String procedimento30Min = procedimentos.get(0).get("id").asText();
        String profissionalId = profissionais.get(0).get("id").asText();

        // Consulta existente: 09:30–10:15 (45 min). Tentativa 10:00–10:30 sobrepõe → 409.
        mockMvc.perform(autenticado(post("/api/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body(procedimento30Min, profissionalId, data, hora.plusMinutes(30)))))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.mensagem").value("Este horário já foi reservado. Escolha outro."));

        // 10:15–10:45 não sobrepõe nem ultrapassa o fechamento da manhã → 201.
        mockMvc.perform(autenticado(post("/api/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body(procedimento30Min, profissionalId, data, hora.plusMinutes(45)))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PROXIMA"))
            .andExpect(jsonPath("$.duracaoMinutos").value(30));
    }

    @Test
    void envioDeMensagemDoPacienteEhPersistido() throws Exception {
        mockMvc.perform(autenticado(post("/api/mensagens")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"texto\":\"Obrigado pela orientação!\"}")))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.remetente").value("PACIENTE"))
            .andExpect(jsonPath("$.texto").value("Obrigado pela orientação!"));

        mockMvc.perform(autenticado(get("/api/mensagens")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].texto", hasItem("Obrigado pela orientação!")));
    }

    private org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder autenticado(
        org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder requisicao) {
        return requisicao.cookie(cookieSessao, cookieXsrf)
            .header("X-XSRF-TOKEN", cookieXsrf.getValue());
    }

    private String body(String procedimentoId, String profissionalId, LocalDate data, LocalTime hora) {
        return String.format(
            "{\"procedimentoId\":\"%s\",\"profissionalId\":\"%s\",\"data\":\"%s\",\"horario\":\"%s\"}",
            procedimentoId, profissionalId, data.format(DateTimeFormatter.ISO_LOCAL_DATE),
            hora.format(DateTimeFormatter.ofPattern("HH:mm")));
    }
}
