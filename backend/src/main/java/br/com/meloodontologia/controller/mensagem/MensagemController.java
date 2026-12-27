package br.com.meloodontologia.controller.mensagem;

import br.com.meloodontologia.dto.mensagem.ContatoChatResponse;
import br.com.meloodontologia.dto.mensagem.MensagemRequest;
import br.com.meloodontologia.dto.mensagem.MensagemResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.mensagem.MensagemService;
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
import java.util.UUID;

@RestController
@RequestMapping("/api/mensagens")
public class MensagemController {

    private final MensagemService mensagemService;
    private final AutenticacaoService autenticacaoService;

    public MensagemController(MensagemService mensagemService,
                              AutenticacaoService autenticacaoService) {
        this.mensagemService = mensagemService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<List<MensagemResponse>> listar(
            @RequestParam(required = false) UUID profissionalId) {
        return ResponseEntity.ok(mensagemService.listarMensagensDoPaciente(
            autenticacaoService.idDoUsuarioAtual(), profissionalId));
    }

    @GetMapping("/contatos")
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<List<ContatoChatResponse>> listarContatos() {
        return ResponseEntity.ok(mensagemService.listarContatosDoPaciente(
            autenticacaoService.idDoUsuarioAtual()));
    }

    @PostMapping
    @PreAuthorize("hasRole('PACIENTE')")
    public ResponseEntity<MensagemResponse> enviar(@Valid @RequestBody MensagemRequest requisicao) {
        MensagemResponse mensagem = mensagemService.enviarMensagemDoPaciente(
            autenticacaoService.idDoUsuarioAtual(), requisicao);
        return ResponseEntity.status(HttpStatus.CREATED).body(mensagem);
    }
}
