package br.com.meloodontologia.controller.dentista;

import br.com.meloodontologia.dto.dentista.RelatorioDentistaRequest;
import br.com.meloodontologia.dto.dentista.RelatorioDentistaResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.dentista.RelatorioDentistaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dentista/relatorios")
public class RelatorioDentistaController {

    private final RelatorioDentistaService relatorioDentistaService;
    private final AutenticacaoService autenticacaoService;

    public RelatorioDentistaController(RelatorioDentistaService relatorioDentistaService,
                                       AutenticacaoService autenticacaoService) {
        this.relatorioDentistaService = relatorioDentistaService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<List<RelatorioDentistaResponse>> listar() {
        return ResponseEntity.ok(relatorioDentistaService.listar(autenticacaoService.idDoUsuarioAtual()));
    }

    @PostMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<RelatorioDentistaResponse> criar(
        @Valid @RequestBody RelatorioDentistaRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED).body(relatorioDentistaService.criar(
            autenticacaoService.idDoUsuarioAtual(), requisicao));
    }
}
