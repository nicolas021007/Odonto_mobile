package br.com.meloodontologia.service.autorizacao;

import br.com.meloodontologia.exception.AcessoNegadoException;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class AutorizacaoService {

    public void verificarPropriedade(UUID usuarioAutenticado, UUID usuarioDonoRecurso) {
        if (usuarioAutenticado == null || !usuarioAutenticado.equals(usuarioDonoRecurso)) {
            throw new AcessoNegadoException("Você só pode acessar seus próprios dados.");
        }
    }
}
