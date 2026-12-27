package br.com.meloodontologia.service.autenticacao;

import br.com.meloodontologia.domain.usuario.PerfilUsuario;
import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.dto.autenticacao.CadastroDentistaRequest;
import br.com.meloodontologia.dto.autenticacao.CadastroRequest;
import br.com.meloodontologia.dto.autenticacao.EntradaRequest;
import br.com.meloodontologia.exception.AutenticacaoInvalidaException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.mapper.usuario.UsuarioMapper;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import br.com.meloodontologia.repository.usuario.UsuarioRepository;
import jakarta.servlet.http.HttpServletResponse;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.OffsetDateTime;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AutenticacaoServiceTest {

    @Mock
    private UsuarioRepository usuarioRepository;

    @Mock
    private ProfissionalRepository profissionalRepository;

    @Mock
    private SessaoService sessaoService;

    @Mock
    private UsuarioMapper usuarioMapper;

    @Mock
    private PasswordEncoder codificadorSenha;

    @InjectMocks
    private AutenticacaoService service;

    @Test
    void cadastroGeraUuidEHashDaSenha() {
        HttpServletResponse resposta = mock(HttpServletResponse.class);
        when(usuarioRepository.existsByEmail("paciente@exemplo.com")).thenReturn(false);
        when(codificadorSenha.encode("senha1234")).thenReturn("hash-bcrypt");

        service.cadastrar(new CadastroRequest("paciente@exemplo.com", "senha1234"), resposta);

        verify(usuarioRepository).save(any(Usuario.class));
        verify(sessaoService).criarSessao(any(Usuario.class), any(HttpServletResponse.class));
    }

    @Test
    void cadastroRejeitaEmailDuplicado() {
        when(usuarioRepository.existsByEmail("paciente@exemplo.com")).thenReturn(true);

        assertThrows(RegraDeNegocioException.class,
            () -> service.cadastrar(new CadastroRequest("paciente@exemplo.com", "senha1234"),
                mock(HttpServletResponse.class)));
        verify(usuarioRepository, never()).save(any());
    }

    @Test
    void entradaComSenhaErradaLancaErroGenerico() {
        Usuario usuario = new Usuario(UUID.randomUUID(), "paciente@exemplo.com",
            "hash-bcrypt", PerfilUsuario.PACIENTE, OffsetDateTime.now());
        when(usuarioRepository.findByEmail("paciente@exemplo.com")).thenReturn(Optional.of(usuario));
        when(codificadorSenha.matches("errada123", "hash-bcrypt")).thenReturn(false);

        assertThrows(AutenticacaoInvalidaException.class,
            () -> service.entrar(new EntradaRequest("paciente@exemplo.com", "errada123"),
                mock(HttpServletResponse.class)));
        verify(sessaoService, never()).criarSessao(any(), any());
    }

    @Test
    void cadastroDentistaCriaUsuarioEProfissional() {
        HttpServletResponse resposta = mock(HttpServletResponse.class);
        when(usuarioRepository.existsByEmail("dra@exemplo.com")).thenReturn(false);
        when(profissionalRepository.existsByCro("CRO-SE 9999")).thenReturn(false);
        when(codificadorSenha.encode("senha1234")).thenReturn("hash-bcrypt");

        service.cadastrarDentista(new CadastroDentistaRequest(
            "Dra. Ana Souza", "Dra. Ana", "CRO-SE 9999", "Ortodontia",
            "dra@exemplo.com", "senha1234"), resposta);

        verify(usuarioRepository).save(any(Usuario.class));
        verify(profissionalRepository).save(any());
        verify(sessaoService).criarSessao(any(Usuario.class), any(HttpServletResponse.class));
    }

    @Test
    void cadastroDentistaRejeitaCroDuplicado() {
        when(usuarioRepository.existsByEmail("dra@exemplo.com")).thenReturn(false);
        when(profissionalRepository.existsByCro("CRO-SE 9999")).thenReturn(true);

        assertThrows(RegraDeNegocioException.class,
            () -> service.cadastrarDentista(new CadastroDentistaRequest(
                "Dra. Ana Souza", "Dra. Ana", "CRO-SE 9999", "Ortodontia",
                "dra@exemplo.com", "senha1234"), mock(HttpServletResponse.class)));
        verify(usuarioRepository, never()).save(any());
        verify(profissionalRepository, never()).save(any());
    }
}
