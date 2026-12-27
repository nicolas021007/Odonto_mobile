package br.com.meloodontologia.controller.agendamento;

import br.com.meloodontologia.dto.agendamento.AgendamentoRequest;
import br.com.meloodontologia.dto.agendamento.AgendamentoResponse;
import br.com.meloodontologia.service.agendamento.AgendamentoService;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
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
@RequestMapping("/api/agendamentos")
public class AgendamentoController {

    private final AgendamentoService agendamentoService;
    private final AutenticacaoService autenticacaoService;

    public AgendamentoController(AgendamentoService agendamentoService,
                                 AutenticacaoService autenticacaoService) {
        this.agendamentoService = agendamentoService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<List<AgendamentoResponse>> listarMeus() {
        return ResponseEntity.ok(agendamentoService.listarDoUsuario(autenticacaoService.idDoUsuarioAtual()));
    }

    @PostMapping
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<AgendamentoResponse> criar(@Valid @RequestBody AgendamentoRequest requisicao) {
        AgendamentoResponse criado = agendamentoService.criar(
            autenticacaoService.idDoUsuarioAtual(), requisicao);
        return ResponseEntity.status(HttpStatus.CREATED).body(criado);
    }
}
