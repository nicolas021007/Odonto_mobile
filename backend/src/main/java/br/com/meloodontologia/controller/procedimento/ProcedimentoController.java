package br.com.meloodontologia.controller.procedimento;

import br.com.meloodontologia.dto.procedimento.ProcedimentoResponse;
import br.com.meloodontologia.service.procedimento.ProcedimentoService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/procedimentos")
public class ProcedimentoController {

    private final ProcedimentoService service;

    public ProcedimentoController(ProcedimentoService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<ProcedimentoResponse>> listar() {
        return ResponseEntity.ok(service.listarAtivos());
    }
}
