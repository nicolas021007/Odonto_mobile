package br.com.meloodontologia.service.clinica;

import br.com.meloodontologia.dto.clinica.ClinicaResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.mapper.clinica.ClinicaMapper;
import br.com.meloodontologia.repository.clinica.ClinicaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ClinicaService {

    private final ClinicaRepository repository;
    private final ClinicaMapper mapper;

    public ClinicaService(ClinicaRepository repository, ClinicaMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public ClinicaResponse obter() {
        return repository.findFirstBy()
            .map(mapper::paraResponse)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Dados da clínica não encontrados."));
    }
}
