package br.com.meloodontologia.controller.clinica;

import br.com.meloodontologia.dto.clinica.ClinicaResponse;
import br.com.meloodontologia.service.clinica.ClinicaService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/clinica")
public class ClinicaController {

    private final ClinicaService service;

    public ClinicaController(ClinicaService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<ClinicaResponse> obter() {
        return ResponseEntity.ok(service.obter());
    }
}
