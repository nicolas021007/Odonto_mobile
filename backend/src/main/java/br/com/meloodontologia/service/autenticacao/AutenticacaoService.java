package br.com.meloodontologia.service.autenticacao;

import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.domain.usuario.PerfilUsuario;
import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.dto.autenticacao.CadastroDentistaRequest;
import br.com.meloodontologia.dto.autenticacao.CadastroRequest;
import br.com.meloodontologia.dto.autenticacao.EntradaRequest;
import br.com.meloodontologia.dto.autenticacao.UsuarioResponse;
import br.com.meloodontologia.exception.AutenticacaoInvalidaException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.mapper.usuario.UsuarioMapper;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import br.com.meloodontologia.repository.usuario.UsuarioRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.Locale;
import java.util.UUID;

@Service
public class AutenticacaoService {

    // Hash BCrypt fixo e fictício usado apenas para equalizar o tempo de resposta quando o e-mail não existe.
    private static final String HASH_DUMMY =
        "$2a$12$C6UzMDM.H6dfI/f/IKcEeOJHfMHuGZ0r5Q4oK9d3xJ1mR7vI1pNQu";

    private final UsuarioRepository usuarioRepository;
    private final ProfissionalRepository profissionalRepository;
    private final SessaoService sessaoService;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder codificadorSenha;

    public AutenticacaoService(UsuarioRepository usuarioRepository,
                               ProfissionalRepository profissionalRepository,
                               SessaoService sessaoService,
                               UsuarioMapper usuarioMapper,
                               PasswordEncoder codificadorSenha) {
        this.usuarioRepository = usuarioRepository;
        this.profissionalRepository = profissionalRepository;
        this.sessaoService = sessaoService;
        this.usuarioMapper = usuarioMapper;
        this.codificadorSenha = codificadorSenha;
    }

    @Transactional
    public UsuarioResponse cadastrar(CadastroRequest requisicao, HttpServletResponse resposta) {
        String email = normalizarEmail(requisicao.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw new RegraDeNegocioException("Este e-mail já está cadastrado.");
        }
        Usuario usuario = new Usuario(
            UUID.randomUUID(),
            email,
            codificadorSenha.encode(requisicao.senha()),
            PerfilUsuario.PACIENTE,
            OffsetDateTime.now()
        );
        usuarioRepository.save(usuario);
        sessaoService.criarSessao(usuario, resposta);
        return usuarioMapper.paraResponse(usuario);
    }

    @Transactional
    public UsuarioResponse cadastrarDentista(CadastroDentistaRequest requisicao, HttpServletResponse resposta) {
        String email = normalizarEmail(requisicao.email());
        if (usuarioRepository.existsByEmail(email)) {
            throw new RegraDeNegocioException("Este e-mail já está cadastrado.");
        }
        String cro = requisicao.cro().trim();
        if (profissionalRepository.existsByCro(cro)) {
            throw new RegraDeNegocioException("Este CRO já está cadastrado.");
        }

        OffsetDateTime agora = OffsetDateTime.now();
        Usuario usuario = new Usuario(
            UUID.randomUUID(),
            email,
            codificadorSenha.encode(requisicao.senha()),
            PerfilUsuario.DENTISTA,
            agora
        );
        usuarioRepository.save(usuario);

        Profissional profissional = new Profissional(
            UUID.randomUUID(),
            usuario,
            requisicao.nome().trim(),
            requisicao.nomeExibicao().trim(),
            cro,
            requisicao.especialidade().trim(),
            null,
            agora
        );
        profissionalRepository.save(profissional);

        sessaoService.criarSessao(usuario, resposta);
        return usuarioMapper.paraResponse(usuario);
    }

    public UsuarioResponse entrar(EntradaRequest requisicao, HttpServletResponse resposta) {
        String email = normalizarEmail(requisicao.email());
        Usuario usuario = usuarioRepository.findByEmail(email).orElse(null);
        String hash = usuario == null ? HASH_DUMMY : usuario.getSenhaHash();
        boolean senhaValida = codificadorSenha.matches(requisicao.senha(), hash);

        if (usuario == null || !usuario.isAtivo() || !senhaValida) {
            throw new AutenticacaoInvalidaException();
        }
        sessaoService.criarSessao(usuario, resposta);
        return usuarioMapper.paraResponse(usuario);
    }

    public void sair(HttpServletRequest requisicao, HttpServletResponse resposta) {
        sessaoService.invalidarSessaoAtual(requisicao, resposta);
    }

    public UsuarioResponse obterUsuarioAtual() {
        Authentication autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacao == null || !autenticacao.isAuthenticated()) {
            throw new AutenticacaoInvalidaException();
        }
        Usuario usuario = usuarioRepository.findByEmail(autenticacao.getName())
            .orElseThrow(AutenticacaoInvalidaException::new);
        return usuarioMapper.paraResponse(usuario);
    }

    public UUID idDoUsuarioAtual() {
        Authentication autenticacao = SecurityContextHolder.getContext().getAuthentication();
        if (autenticacao == null || !autenticacao.isAuthenticated()) {
            throw new AutenticacaoInvalidaException();
        }
        return usuarioRepository.findByEmail(autenticacao.getName())
            .orElseThrow(AutenticacaoInvalidaException::new)
            .getId();
    }

    /** Usado pelo seed de demonstração apenas no perfil dev. */
    public void cadastrarUsuarioDemo(String email, String senha, PerfilUsuario perfil) {
        String emailNormalizado = normalizarEmail(email);
        if (usuarioRepository.existsByEmail(emailNormalizado)) {
            return;
        }
        Usuario usuario = new Usuario(
            UUID.randomUUID(),
            emailNormalizado,
            codificadorSenha.encode(senha),
            perfil,
            OffsetDateTime.now()
        );
        usuarioRepository.save(usuario);
    }

    private String normalizarEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
