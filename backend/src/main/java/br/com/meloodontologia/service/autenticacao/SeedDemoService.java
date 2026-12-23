package br.com.meloodontologia.service.autenticacao;

import br.com.meloodontologia.domain.usuario.PerfilUsuario;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;

/**
 * Usuários fictícios de demonstração em qualquer perfil SOMENTE quando
 * MELO_DEMO_SENHA_DENTISTA e MELO_DEMO_SENHA_PACIENTE estiverem definidas.
 * Senhas nunca ficam no Git nem em logs.
 */
@Component
public class SeedDemoService implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedDemoService.class);

    private final AutenticacaoService autenticacaoService;

    @Value("${MELO_DEMO_EMAIL_DENTISTA:dentista@demo.meloodontologia.com}")
    private String emailDentista;

    @Value("${MELO_DEMO_SENHA_DENTISTA:}")
    private String senhaDentista;

    @Value("${MELO_DEMO_EMAIL_PACIENTE:paciente@demo.meloodontologia.com}")
    private String emailPaciente;

    @Value("${MELO_DEMO_SENHA_PACIENTE:}")
    private String senhaPaciente;

    public SeedDemoService(AutenticacaoService autenticacaoService) {
        this.autenticacaoService = autenticacaoService;
    }

    private static final String EMAIL_PADRAO_DENTISTA = "dentista@demo.meloodontologia.com";
    private static final String EMAIL_PADRAO_PACIENTE = "paciente@demo.meloodontologia.com";

    @Override
    public void run(ApplicationArguments args) {
        boolean senhasValidas = senhaValida(senhaDentista) && senhaValida(senhaPaciente);
        if (!senhasValidas) {
            log.info("Seed de demonstração ignorado (variáveis de senha não definidas ou inválidas).");
            return;
        }
        autenticacaoService.cadastrarUsuarioDemo(
            resolverEmail(emailDentista, EMAIL_PADRAO_DENTISTA), senhaDentista, PerfilUsuario.DENTISTA);
        autenticacaoService.cadastrarUsuarioDemo(
            resolverEmail(emailPaciente, EMAIL_PADRAO_PACIENTE), senhaPaciente, PerfilUsuario.PACIENTE);
        log.info("Seed de demonstração processado (sem registrar credenciais em log).");
    }

    private boolean senhaValida(String senha) {
        return senha != null && senha.length() >= 8 && senha.length() <= 64;
    }

    private String resolverEmail(String valor, String padrao) {
        return valor != null && !valor.isBlank() ? valor.trim() : padrao;
    }
}
