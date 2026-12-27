package br.com.meloodontologia.controller.dentista;

import br.com.meloodontologia.dto.dentista.ResumoDentistaResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.dentista.ResumoDentistaService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dentista/resumo")
public class ResumoDentistaController {

    private final ResumoDentistaService resumoDentistaService;
    private final AutenticacaoService autenticacaoService;

    public ResumoDentistaController(ResumoDentistaService resumoDentistaService,
                                    AutenticacaoService autenticacaoService) {
        this.resumoDentistaService = resumoDentistaService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<ResumoDentistaResponse> obter() {
        return ResponseEntity.ok(resumoDentistaService.obter(autenticacaoService.idDoUsuarioAtual()));
    }
}
