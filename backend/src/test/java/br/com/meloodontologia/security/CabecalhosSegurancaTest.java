package br.com.meloodontologia.security;

import br.com.meloodontologia.controller.autenticacao.AutenticacaoController;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.hamcrest.Matchers.containsString;
import static org.mockito.Mockito.mock;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class CabecalhosSegurancaTest {

    @Test
    void respondeComCabecalhosBasicosDeSeguranca() throws Exception {
        MockMvc mockMvc = MockMvcBuilders
            .standaloneSetup(new AutenticacaoController(mock(AutenticacaoService.class)))
            .addFilters(new CabecalhosSegurancaFilter())
            .build();

        mockMvc.perform(get("/api/autenticacao/me"))
            .andExpect(status().isOk())
            .andExpect(header().string("Content-Security-Policy", containsString("default-src 'self'")))
            .andExpect(header().string("Content-Security-Policy", containsString("frame-ancestors 'none'")))
            .andExpect(header().string("Content-Security-Policy", containsString("style-src 'self' 'unsafe-inline'")))
            .andExpect(header().string("X-Content-Type-Options", "nosniff"))
            .andExpect(header().string("X-Frame-Options", "DENY"))
            .andExpect(header().string("Referrer-Policy", "strict-origin-when-cross-origin"))
            .andExpect(header().string("Cache-Control", "no-store"));
    }
}
