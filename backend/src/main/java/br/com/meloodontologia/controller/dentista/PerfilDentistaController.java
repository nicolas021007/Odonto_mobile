package br.com.meloodontologia.controller.dentista;

import br.com.meloodontologia.dto.dentista.PerfilProfissionalRequest;
import br.com.meloodontologia.dto.dentista.PerfilProfissionalResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.dentista.PerfilDentistaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dentista/me")
public class PerfilDentistaController {

    private final PerfilDentistaService perfilDentistaService;
    private final AutenticacaoService autenticacaoService;

    public PerfilDentistaController(PerfilDentistaService perfilDentistaService,
                                    AutenticacaoService autenticacaoService) {
        this.perfilDentistaService = perfilDentistaService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<PerfilProfissionalResponse> obter() {
        return ResponseEntity.ok(perfilDentistaService.obter(autenticacaoService.idDoUsuarioAtual()));
    }

    @PutMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<PerfilProfissionalResponse> atualizar(
        @Valid @RequestBody PerfilProfissionalRequest requisicao) {
        return ResponseEntity.ok(perfilDentistaService.atualizar(
            autenticacaoService.idDoUsuarioAtual(), requisicao));
    }
}
