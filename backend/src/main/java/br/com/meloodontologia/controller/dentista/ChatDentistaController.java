package br.com.meloodontologia.controller.dentista;

import br.com.meloodontologia.dto.mensagem.MensagemRequest;
import br.com.meloodontologia.dto.mensagem.MensagemResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import br.com.meloodontologia.service.mensagem.MensagemService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/dentista/chat")
@PreAuthorize("hasRole('DENTISTA')")
public class ChatDentistaController {

    private final MensagemService mensagemService;
    private final AutenticacaoService autenticacaoService;

    public ChatDentistaController(MensagemService mensagemService, AutenticacaoService autenticacaoService) {
        this.mensagemService = mensagemService;
        this.autenticacaoService = autenticacaoService;
    }

    @GetMapping("/pacientes/{pacienteId}/mensagens")
    public ResponseEntity<List<MensagemResponse>> listar(@PathVariable UUID pacienteId) {
        return ResponseEntity.ok(mensagemService.listarMensagensDoDentista(
            autenticacaoService.idDoUsuarioAtual(), pacienteId));
    }

    @PostMapping("/pacientes/{pacienteId}/mensagens")
    public ResponseEntity<MensagemResponse> enviar(@PathVariable UUID pacienteId,
                                                   @Valid @RequestBody MensagemRequest requisicao) {
        MensagemResponse mensagem = mensagemService.enviarMensagemDoDentista(
            autenticacaoService.idDoUsuarioAtual(), pacienteId, requisicao);
        return ResponseEntity.status(HttpStatus.CREATED).body(mensagem);
    }
}
