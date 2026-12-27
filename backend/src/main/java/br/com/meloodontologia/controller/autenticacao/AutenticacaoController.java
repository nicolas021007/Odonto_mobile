package br.com.meloodontologia.controller.autenticacao;

import br.com.meloodontologia.dto.autenticacao.CadastroDentistaRequest;
import br.com.meloodontologia.dto.autenticacao.CadastroRequest;
import br.com.meloodontologia.dto.autenticacao.EntradaRequest;
import br.com.meloodontologia.dto.autenticacao.UsuarioResponse;
import br.com.meloodontologia.service.autenticacao.AutenticacaoService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/autenticacao")
public class AutenticacaoController {

    private final AutenticacaoService autenticacaoService;

    public AutenticacaoController(AutenticacaoService autenticacaoService) {
        this.autenticacaoService = autenticacaoService;
    }

    @PostMapping("/cadastro")
    public ResponseEntity<UsuarioResponse> cadastrar(@Valid @RequestBody CadastroRequest requisicao,
                                                     HttpServletResponse resposta) {
        UsuarioResponse usuario = autenticacaoService.cadastrar(requisicao, resposta);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuario);
    }

    @PostMapping("/cadastro-dentista")
    public ResponseEntity<UsuarioResponse> cadastrarDentista(@Valid @RequestBody CadastroDentistaRequest requisicao,
                                                             HttpServletResponse resposta) {
        UsuarioResponse usuario = autenticacaoService.cadastrarDentista(requisicao, resposta);
        return ResponseEntity.status(HttpStatus.CREATED).body(usuario);
    }

    @PostMapping("/entrar")
    public ResponseEntity<UsuarioResponse> entrar(@Valid @RequestBody EntradaRequest requisicao,
                                                  HttpServletResponse resposta) {
        return ResponseEntity.ok(autenticacaoService.entrar(requisicao, resposta));
    }

    @PostMapping("/sair")
    public ResponseEntity<Void> sair(HttpServletRequest requisicao, HttpServletResponse resposta) {
        autenticacaoService.sair(requisicao, resposta);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponse> obterMe() {
        return ResponseEntity.ok(autenticacaoService.obterUsuarioAtual());
    }
}
