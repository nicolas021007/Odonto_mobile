package br.com.meloodontologia.controller.dentista;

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
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.testcontainers.containers.PostgreSQLContainer;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.domain.usuario.PerfilUsuario;
import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import br.com.meloodontologia.repository.usuario.UsuarioRepository;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/** Fluxo real do perfil DENTISTA com PostgreSQL via Testcontainers. */
@SpringBootTest(properties = {
    "MELO_DEMO_SENHA_DENTISTA=SenhaDemo123!",
    "MELO_DEMO_SENHA_PACIENTE=SenhaDemo123!"
})
@AutoConfigureMockMvc
@Testcontainers
class DentistaIntegracaoTest {

    private static final ZoneId FUSO = ZoneId.of("America/Maceio");
    private static final String SENHA_DEMO = "SenhaDemo123!";

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper mapeadorJson;

    @Autowired
    private PasswordEncoder codificadorSenha;

    @Autowired
    private UsuarioRepository usuarioRepository;

    @Autowired
    private ProfissionalRepository profissionalRepository;

    private Cookie cookieSessao;
    private Cookie cookieXsrf;

    @BeforeEach
    void autenticarDentistaDemo() throws Exception {
        autenticarComo("dentista@demo.meloodontologia.com", SENHA_DEMO);
    }

    @Test
    void resumoAgendaPacientesRelatoriosEPerfilVemDaApi() throws Exception {
        mockMvc.perform(autenticado(get("/api/dentista/resumo")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.atendimentosNoMes", greaterThanOrEqualTo(1)))
            .andExpect(jsonPath("$.totalPacientes", greaterThanOrEqualTo(5)))
            .andExpect(jsonPath("$.proximas", greaterThanOrEqualTo(3)))
            .andExpect(jsonPath("$.concluidas", greaterThanOrEqualTo(3)))
            .andExpect(jsonPath("$.proximosAtendimentos.length()").value(3));

        mockMvc.perform(autenticado(get("/api/dentista/agendamentos")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].pacienteNome").isNotEmpty())
            .andExpect(jsonPath("$[0].procedimentoTitulo").isNotEmpty());

        mockMvc.perform(autenticado(get("/api/dentista/agendamentos")).param("status", "CONCLUIDA"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].status", hasItem("CONCLUIDA")));

        mockMvc.perform(autenticado(get("/api/dentista/pacientes")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.nome == 'Mariana Costa')]").exists())
            .andExpect(jsonPath("$[?(@.nome == 'Lucas Andrade')]").exists());

        mockMvc.perform(autenticado(get("/api/dentista/relatorios")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].titulo").isNotEmpty())
            .andExpect(jsonPath("$[0].pacienteNome").isNotEmpty());

        mockMvc.perform(autenticado(get("/api/dentista/me")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nome").value("Rafael de Melo"))
            .andExpect(jsonPath("$.nomeExibicao").value("Dr. Melo"))
            .andExpect(jsonPath("$.cro").value("CRO-SE 2841"))
            .andExpect(jsonPath("$.clinicaNome").value("Melo Odontologia"))
            .andExpect(jsonPath("$.duracaoPadraoMinutos").value(30));
    }

    @Test
    void agendamentoDoDentistaUsaMesmaRegraDeConflitoDaFase3() throws Exception {
        JsonNode agendamentos = mapeadorJson.readTree(
            mockMvc.perform(autenticado(get("/api/dentista/agendamentos")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        JsonNode proxima = null;
        for (JsonNode item : agendamentos) {
            if ("PROXIMA".equals(item.get("status").asText())) {
                proxima = item;
                break;
            }
        }
        assertNotNull(proxima, "O seed deve criar consultas futuras");

        OffsetDateTime inicio = OffsetDateTime.parse(proxima.get("dataHoraInicio").asText())
            .atZoneSameInstant(FUSO).toOffsetDateTime();
        LocalDate data = inicio.toLocalDate();
        LocalTime hora = inicio.toLocalTime();
        String pacienteId = proxima.get("pacienteId").asText();
        String procedimento30Min = "22222222-1111-1111-1111-111111111111";

        // Sobreposição com a consulta existente → 409, mesma regra do paciente.
        mockMvc.perform(autenticado(post("/api/dentista/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(bodyAgendamento(pacienteId, procedimento30Min, data, hora.plusMinutes(15)))))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.mensagem").value("Este horário já foi reservado. Escolha outro."));

        // Domingo → 400 (fora do expediente).
        LocalDate domingo = data;
        while (domingo.getDayOfWeek() != DayOfWeek.SUNDAY) {
            domingo = domingo.plusDays(1);
        }
        mockMvc.perform(autenticado(post("/api/dentista/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(bodyAgendamento(pacienteId, procedimento30Min, domingo, LocalTime.of(9, 0)))))
            .andExpect(status().isBadRequest());

        // Horário livre no mesmo dia (após o término da consulta) → 201.
        mockMvc.perform(autenticado(post("/api/dentista/agendamentos")
                .contentType(MediaType.APPLICATION_JSON)
                .content(bodyAgendamento(pacienteId, procedimento30Min, data, LocalTime.of(16, 30)))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PROXIMA"))
            .andExpect(jsonPath("$.duracaoMinutos").value(30));
    }

    @Test
    void novoPacienteBuscaPorAlergiaObservacoesERelatorioSaoPersistidos() throws Exception {
        String novoPaciente = mockMvc.perform(autenticado(post("/api/dentista/pacientes")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"nome":"Beatriz Nunes","telefone":"(79) 99966-7788",
                     "dataNascimento":"1993-06-15","alergias":"Dipirona",
                     "observacoesClinicas":"Prefere atendimento no turno da manhã."}
                    """)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.nome").value("Beatriz Nunes"))
            .andExpect(jsonPath("$.observacoesClinicas").value("Prefere atendimento no turno da manhã."))
            .andReturn().getResponse().getContentAsString();
        String pacienteId = mapeadorJson.readTree(novoPaciente).get("id").asText();

        mockMvc.perform(autenticado(get("/api/dentista/pacientes")).param("busca", "dipirona"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].nome", hasItem("Beatriz Nunes")));

        mockMvc.perform(autenticado(put("/api/dentista/pacientes/" + pacienteId + "/observacoes-clinicas")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"observacoes\":\"Reavaliar sensibilidade e ajustar orientação de higiene.\"}")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.observacoesClinicas")
                .value("Reavaliar sensibilidade e ajustar orientação de higiene."));

        mockMvc.perform(autenticado(post("/api/dentista/relatorios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(String.format("""
                    {"pacienteId":"%s","titulo":"Consulta de Acompanhamento",
                     "resumo":"Exame clínico sem intercorrências; orientada higiene bucal."}
                    """, pacienteId))))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.titulo").value("Consulta de Acompanhamento"))
            .andExpect(jsonPath("$.pacienteNome").value("Beatriz Nunes"));

        mockMvc.perform(autenticado(get("/api/dentista/relatorios")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[*].titulo", hasItem("Consulta de Acompanhamento")));
    }

    @Test
    void perfilProfissionalPodeSerEditadoEValidado() throws Exception {
        mockMvc.perform(autenticado(put("/api/dentista/me")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"nome":"Rafael de Melo","nomeExibicao":"Dr. Melo","cro":"CRO-SE 2841",
                     "especialidade":"Clínica Geral e Endodontia","abordagem":"Atendimento calmo",
                     "clinicaNome":"Melo Odontologia",
                     "endereco":"Av. Beira Mar, 1240 — Sala 204 • Aracaju/SE",
                     "horarioFuncionamento":"Seg a Sex: 08h às 18h",
                     "telefone":"(79) 99880-2841","email":"dr.melo@meloodontologia.com.br",
                     "duracaoPadraoMinutos":10}
                    """)))
            .andExpect(status().isBadRequest());

        mockMvc.perform(autenticado(put("/api/dentista/me")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"nome":"Rafael de Melo","nomeExibicao":"Dr. Rafael Melo","cro":"CRO-SE 2841",
                     "especialidade":"Clínica Geral e Endodontia","abordagem":"Atendimento calmo",
                     "clinicaNome":"Melo Odontologia",
                     "endereco":"Av. Beira Mar, 1240 — Sala 204 • Aracaju/SE",
                     "horarioFuncionamento":"Seg a Sex: 08h às 18h",
                     "telefone":"(79) 99880-2841","email":"dr.melo@meloodontologia.com.br",
                     "duracaoPadraoMinutos":45}
                    """)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nomeExibicao").value("Dr. Rafael Melo"))
            .andExpect(jsonPath("$.duracaoPadraoMinutos").value(45));

        // Restaura o perfil demo para não afetar os demais testes que compartilham o contexto.
        mockMvc.perform(autenticado(put("/api/dentista/me")
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"nome":"Rafael de Melo","nomeExibicao":"Dr. Melo","cro":"CRO-SE 2841",
                     "especialidade":"Clínica Geral e Endodontia","abordagem":"Atendimento calmo",
                     "clinicaNome":"Melo Odontologia",
                     "endereco":"Av. Beira Mar, 1240 — Sala 204 • Aracaju/SE",
                     "horarioFuncionamento":"Seg a Sex: 08h às 18h",
                     "telefone":"(79) 99880-2841","email":"dr.melo@meloodontologia.com.br",
                     "duracaoPadraoMinutos":30}
                    """)))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.nomeExibicao").value("Dr. Melo"));
    }

    @Test
    void perfisSaoIsoladosEPropriedadeDosRecursosEhVerificada() throws Exception {
        mockMvc.perform(autenticado(get("/api/pacientes/me")))
            .andExpect(status().isForbidden());

        JsonNode pacientes = mapeadorJson.readTree(
            mockMvc.perform(autenticado(get("/api/dentista/pacientes")))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString());
        String pacienteId = pacientes.get(0).get("id").asText();

        // Outro profissional não pode agendar/emitir relatório/editar observações de paciente alheio.
        String emailOutro = "outro.dentista@demo.meloodontologia.com";
        OffsetDateTime agora = OffsetDateTime.now();
        Usuario outroUsuario = usuarioRepository.save(new Usuario(
            UUID.randomUUID(), emailOutro, codificadorSenha.encode(SENHA_DEMO),
            PerfilUsuario.DENTISTA, agora));
        profissionalRepository.save(new Profissional(
            UUID.randomUUID(), outroUsuario, "Camila Teste", "Dra. Camila Teste",
            "CRO-SE 9999", "Ortodontia e Estética", "Atendimento minucioso", agora));
        autenticarComo(emailOutro, SENHA_DEMO);
        mockMvc.perform(autenticado(get("/api/dentista/pacientes")))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.length()").value(0));

        mockMvc.perform(autenticado(put("/api/dentista/pacientes/" + pacienteId + "/observacoes-clinicas")
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"observacoes\":\"Tentativa indevida.\"}")))
            .andExpect(status().isForbidden());

        mockMvc.perform(autenticado(post("/api/dentista/relatorios")
                .contentType(MediaType.APPLICATION_JSON)
                .content(String.format("""
                    {"pacienteId":"%s","titulo":"Relatório indevido","resumo":"Não deveria ser permitido."}
                    """, pacienteId))))
            .andExpect(status().isForbidden());

        // Paciente não acessa endpoints do dentista.
        autenticarComo("paciente@demo.meloodontologia.com", SENHA_DEMO);
        mockMvc.perform(autenticado(get("/api/dentista/resumo")))
            .andExpect(status().isForbidden());
    }

    private void autenticarComo(String email, String senha) throws Exception {
        MvcResult inicio = mockMvc.perform(get("/api/autenticacao/me"))
            .andExpect(status().isUnauthorized())
            .andReturn();
        cookieXsrf = inicio.getResponse().getCookie("XSRF-TOKEN");
        assertNotNull(cookieXsrf);

        MvcResult entrada = mockMvc.perform(post("/api/autenticacao/entrar")
                .cookie(cookieXsrf)
                .header("X-XSRF-TOKEN", cookieXsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content(String.format("{\"email\":\"%s\",\"senha\":\"%s\"}", email, senha)))
            .andExpect(status().isOk())
            .andReturn();
        cookieSessao = entrada.getResponse().getCookie("melo_sessao");
        assertNotNull(cookieSessao);
    }

    private MockHttpServletRequestBuilder autenticado(MockHttpServletRequestBuilder requisicao) {
        return requisicao.cookie(cookieSessao, cookieXsrf)
            .header("X-XSRF-TOKEN", cookieXsrf.getValue());
    }

    private String bodyAgendamento(String pacienteId, String procedimentoId, LocalDate data, LocalTime hora) {
        return String.format(
            "{\"pacienteId\":\"%s\",\"procedimentoId\":\"%s\",\"data\":\"%s\",\"horario\":\"%s\"}",
            pacienteId, procedimentoId, data.format(DateTimeFormatter.ISO_LOCAL_DATE),
            hora.format(DateTimeFormatter.ofPattern("HH:mm")));
    }
}
