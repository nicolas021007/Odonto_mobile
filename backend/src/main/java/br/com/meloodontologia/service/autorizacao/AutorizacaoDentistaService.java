package br.com.meloodontologia.service.autorizacao;

import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.exception.AcessoNegadoException;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

/** Verificação de propriedade dos recursos clínicos do perfil DENTISTA. */
@Service
public class AutorizacaoDentistaService {

private final ProfissionalRepository profissionalRepository;
    private final PacienteRepository pacienteRepository;

    public AutorizacaoDentistaService(ProfissionalRepository profissionalRepository,
                                      PacienteRepository pacienteRepository) {
        this.profissionalRepository = profissionalRepository;
        this.pacienteRepository = pacienteRepository;
    }

    @Transactional(readOnly = true)
    public Profissional obterProfissionalAutenticado(UUID usuarioId) {
        return profissionalRepository.findByUsuarioId(usuarioId)
            .orElseThrow(() -> new AcessoNegadoException(
                "Nenhum perfil profissional está vinculado a este usuário."));
    }

    public void verificarProfissional(UUID profissionalAutenticado, UUID profissionalInformado) {
        if (profissionalInformado != null && !profissionalAutenticado.equals(profissionalInformado)) {
            throw new AcessoNegadoException("Você só pode gerenciar a sua própria agenda.");
        }
    }

    @Transactional(readOnly = true)
    public void verificarPacienteDoProfissional(UUID pacienteId, UUID profissionalId) {
        if (pacienteRepository.contarDoProfissional(pacienteId, profissionalId) == 0) {
            throw new AcessoNegadoException("Este paciente não pertence à sua agenda.");
        }
    }
}
