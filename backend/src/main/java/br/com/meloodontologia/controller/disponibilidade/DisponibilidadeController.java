package br.com.meloodontologia.controller.disponibilidade;

import br.com.meloodontologia.dto.disponibilidade.DisponibilidadeResponse;
import br.com.meloodontologia.service.disponibilidade.DisponibilidadeService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.UUID;

@RestController
@RequestMapping("/api/disponibilidade")
public class DisponibilidadeController {

    private final DisponibilidadeService service;

    public DisponibilidadeController(DisponibilidadeService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<DisponibilidadeResponse> consultar(
        @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
        @RequestParam UUID procedimentoId,
        @RequestParam UUID profissionalId) {
        return ResponseEntity.ok(service.consultar(data, procedimentoId, profissionalId));
    }
}
