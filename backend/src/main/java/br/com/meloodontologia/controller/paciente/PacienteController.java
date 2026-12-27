package br.com.meloodontologia.controller.paciente;

import br.com.meloodontologia.dto.paciente.PacienteCadastroRequest;
import br.com.meloodontologia.dto.paciente.PacienteResponse;
import br.com.meloodontologia.dto.paciente.PreferenciaConfortoRequest;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.paciente.PacienteService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/pacientes")
public class PacienteController {

    private final PacienteService pacienteService;
    private final AutenticacaoService autenticacaoService;

    public PacienteController(PacienteService pacienteService,
                              AutenticacaoService autenticacaoService) {
        this.pacienteService = pacienteService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping("/me")
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<PacienteResponse> obterMe() {
        return ResponseEntity.ok(pacienteService.obterDoUsuario(autenticacaoService.idDoUsuarioAtual()));
    }

    @PostMapping("/me")
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<PacienteResponse> cadastrar(@Valid @RequestBody PacienteCadastroRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
            pacienteService.cadastrar(autenticacaoService.idDoUsuarioAtual(), requisicao));
    }

    @PutMapping("/me/preferencia-conforto")
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<PacienteResponse> atualizarPreferencia(
        @Valid @RequestBody PreferenciaConfortoRequest requisicao) {
        return ResponseEntity.ok(pacienteService.atualizarPreferenciaConforto(
            autenticacaoService.idDoUsuarioAtual(), requisicao));
    }
}
