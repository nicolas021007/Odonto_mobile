package br.com.meloodontologia.controller.dentista;

import br.com.meloodontologia.dto.dentista.AgendamentoDentistaRequest;
import br.com.meloodontologia.dto.dentista.AgendamentoDentistaResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.dentista.AgendamentoDentistaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/dentista/agendamentos")
public class AgendamentoDentistaController {

    private final AgendamentoDentistaService agendamentoDentistaService;
    private final AutenticacaoService autenticacaoService;

    public AgendamentoDentistaController(AgendamentoDentistaService agendamentoDentistaService,
                                         AutenticacaoService autenticacaoService) {
        this.agendamentoDentistaService = agendamentoDentistaService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<List<AgendamentoDentistaResponse>> listar(
        @RequestParam(required = false) String status) {
        return ResponseEntity.ok(agendamentoDentistaService.listar(
            autenticacaoService.idDoUsuarioAtual(), status));
    }

    @PostMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<AgendamentoDentistaResponse> criar(
        @Valid @RequestBody AgendamentoDentistaRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED).body(agendamentoDentistaService.criar(
            autenticacaoService.idDoUsuarioAtual(), requisicao));
    }
}
