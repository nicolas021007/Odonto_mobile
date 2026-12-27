package br.com.meloodontologia.service.autorizacao;

import br.com.meloodontologia.exception.AcessoNegadoException;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertDoesNotThrow;
import static org.junit.jupiter.api.Assertions.assertThrows;

class AutorizacaoServiceTest {

    private final AutorizacaoService service = new AutorizacaoService();

    @Test
    void permiteQuandoUsuarioEhDonoDoRecurso() {
        UUID usuario = UUID.randomUUID();
        assertDoesNotThrow(() -> service.verificarPropriedade(usuario, usuario));
    }

    @Test
    void bloqueiaAcessoCruzadoEntrePacientes() {
        UUID pacienteA = UUID.randomUUID();
        UUID pacienteB = UUID.randomUUID();
        assertThrows(AcessoNegadoException.class, () -> service.verificarPropriedade(pacienteA, pacienteB));
    }
}
