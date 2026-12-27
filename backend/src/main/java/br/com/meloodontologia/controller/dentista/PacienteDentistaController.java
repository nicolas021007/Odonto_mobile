package br.com.meloodontologia.controller.dentista;

import br.com.meloodontologia.dto.dentista.ObservacoesClinicasRequest;
import br.com.meloodontologia.dto.dentista.PacienteDentistaRequest;
import br.com.meloodontologia.dto.dentista.PacienteDentistaResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.dentista.PacienteDentistaService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/dentista/pacientes")
public class PacienteDentistaController {

    private final PacienteDentistaService pacienteDentistaService;
    private final AutenticacaoService autenticacaoService;

    public PacienteDentistaController(PacienteDentistaService pacienteDentistaService,
                                      AutenticacaoService autenticacaoService) {
        this.pacienteDentistaService = pacienteDentistaService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<List<PacienteDentistaResponse>> listar(
        @RequestParam(required = false) String busca) {
        return ResponseEntity.ok(pacienteDentistaService.listar(
            autenticacaoService.idDoUsuarioAtual(), busca));
    }

    @PostMapping
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<PacienteDentistaResponse> criar(
        @Valid @RequestBody PacienteDentistaRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED).body(pacienteDentistaService.criar(
            autenticacaoService.idDoUsuarioAtual(), requisicao));
    }

    @PutMapping("/{id}/observacoes-clinicas")
    @PreAuthorize("hasRole('DENTISTA')")
    public ResponseEntity<PacienteDentistaResponse> atualizarObservacoes(
        @PathVariable UUID id, @Valid @RequestBody ObservacoesClinicasRequest requisicao) {
        return ResponseEntity.ok(pacienteDentistaService.atualizarObservacoesClinicas(
            autenticacaoService.idDoUsuarioAtual(), id, requisicao));
    }
}
