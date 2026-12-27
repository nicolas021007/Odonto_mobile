package br.com.meloodontologia.service.profissional;

import br.com.meloodontologia.dto.profissional.ProfissionalResponse;
import br.com.meloodontologia.mapper.profissional.ProfissionalMapper;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProfissionalService {

    private final ProfissionalRepository repository;
    private final ProfissionalMapper mapper;

    public ProfissionalService(ProfissionalRepository repository, ProfissionalMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ProfissionalResponse> listar() {
        return repository.findAllByOrderByCroAsc().stream().map(mapper::paraResponse).toList();
    }
}
