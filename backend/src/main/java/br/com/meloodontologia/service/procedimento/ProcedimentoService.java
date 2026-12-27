package br.com.meloodontologia.service.procedimento;

import br.com.meloodontologia.dto.procedimento.ProcedimentoResponse;
import br.com.meloodontologia.mapper.procedimento.ProcedimentoMapper;
import br.com.meloodontologia.repository.procedimento.ProcedimentoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ProcedimentoService {

    private final ProcedimentoRepository repository;
    private final ProcedimentoMapper mapper;

    public ProcedimentoService(ProcedimentoRepository repository, ProcedimentoMapper mapper) {
        this.repository = repository;
        this.mapper = mapper;
    }

    @Transactional(readOnly = true)
    public List<ProcedimentoResponse> listarAtivos() {
        return repository.findByAtivoTrueOrderByTituloAsc().stream().map(mapper::paraResponse).toList();
    }
}
