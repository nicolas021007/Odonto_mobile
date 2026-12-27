package br.com.meloodontologia.controller.autenticacao;

import jakarta.servlet.http.Cookie;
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

import static org.hamcrest.Matchers.containsString;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers
class AutenticacaoControllerTest {

    @Container
    @ServiceConnection
    static PostgreSQLContainer<?> postgres = new PostgreSQLContainer<>("postgres:16-alpine");

    @Autowired
    private MockMvc mockMvc;

    @Test
    void fluxoDeCadastroSessaoSaidaECabecalhos() throws Exception {
        MvcResult inicio = mockMvc.perform(get("/api/autenticacao/me"))
            .andExpect(status().isUnauthorized())
            .andExpect(header().string("Content-Security-Policy", containsString("default-src 'self'")))
            .andExpect(header().string("X-Content-Type-Options", "nosniff"))
            .andExpect(header().string("X-Frame-Options", "DENY"))
            .andReturn();

        Cookie xsrf = inicio.getResponse().getCookie("XSRF-TOKEN");
        org.junit.jupiter.api.Assertions.assertNotNull(xsrf, "Cookie CSRF deve ser emitido");

        MvcResult cadastro = mockMvc.perform(post("/api/autenticacao/cadastro")
                .cookie(xsrf)
                .header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"demo.paciente@exemplo.com\",\"senha\":\"senha1234\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.perfil").value("PACIENTE"))
            .andExpect(header().string("Set-Cookie", containsString("HttpOnly")))
            .andExpect(header().string("Set-Cookie", containsString("SameSite=Lax")))
            .andExpect(header().string("Cache-Control", "no-store"))
            .andReturn();

        Cookie sessao = cadastro.getResponse().getCookie("melo_sessao");
        org.junit.jupiter.api.Assertions.assertNotNull(sessao, "Cookie de sessão deve ser emitido");

        mockMvc.perform(get("/api/autenticacao/me").cookie(sessao))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("demo.paciente@exemplo.com"));

        mockMvc.perform(post("/api/autenticacao/sair")
                .cookie(xsrf, sessao)
                .header("X-XSRF-TOKEN", xsrf.getValue()))
            .andExpect(status().isNoContent());

        mockMvc.perform(get("/api/autenticacao/me").cookie(sessao))
            .andExpect(status().isUnauthorized());
    }

    @Test
    void entradaComSenhaIncorretaRetorna401Generico() throws Exception {
        MvcResult inicio = mockMvc.perform(get("/api/autenticacao/me")).andReturn();
        Cookie xsrf = inicio.getResponse().getCookie("XSRF-TOKEN");

        mockMvc.perform(post("/api/autenticacao/entrar")
                .cookie(xsrf)
                .header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"inexistente@exemplo.com\",\"senha\":\"senha1234\"}"))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.mensagem").value("E-mail ou senha inválidos."));
    }

    @Test
    void primeiroPostEntrarNaoRetorna403AposCarregarMe() throws Exception {
        MvcResult inicio = mockMvc.perform(get("/api/autenticacao/me"))
            .andExpect(status().isUnauthorized())
            .andReturn();
        Cookie xsrf = inicio.getResponse().getCookie("XSRF-TOKEN");
        org.junit.jupiter.api.Assertions.assertNotNull(xsrf, "GET /me deve emitir XSRF-TOKEN");

        mockMvc.perform(post("/api/autenticacao/cadastro")
                .cookie(xsrf)
                .header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"login.demo@exemplo.com\",\"senha\":\"senha1234\"}"))
            .andExpect(status().isCreated());

        mockMvc.perform(post("/api/autenticacao/entrar")
                .cookie(xsrf)
                .header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"login.demo@exemplo.com\",\"senha\":\"senha1234\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.perfil").value("PACIENTE"));
    }

    @Test
    void cadastroDentistaCriaContaComPerfilDentista() throws Exception {
        MvcResult inicio = mockMvc.perform(get("/api/autenticacao/me"))
            .andExpect(status().isUnauthorized())
            .andReturn();
        Cookie xsrf = inicio.getResponse().getCookie("XSRF-TOKEN");
        org.junit.jupiter.api.Assertions.assertNotNull(xsrf);

        mockMvc.perform(post("/api/autenticacao/cadastro-dentista")
                .cookie(xsrf)
                .header("X-XSRF-TOKEN", xsrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"nome\":\"Dra. Ana Souza\",\"nomeExibicao\":\"Dra. Ana\",\"cro\":\"CRO-SE 9999\",\"especialidade\":\"Ortodontia\",\"email\":\"dra.ana@exemplo.com\",\"senha\":\"senha1234\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.perfil").value("DENTISTA"))
            .andExpect(jsonPath("$.email").value("dra.ana@exemplo.com"));
    }
}
