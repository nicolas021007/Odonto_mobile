package br.com.meloodontologia.service.autenticacao;

import br.com.meloodontologia.domain.agendamento.Agendamento;
import br.com.meloodontologia.domain.agendamento.StatusAgendamento;
import br.com.meloodontologia.domain.disponibilidade.BloqueioAgenda;
import br.com.meloodontologia.domain.mensagem.Mensagem;
import br.com.meloodontologia.domain.mensagem.RemetenteMensagem;
import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.procedimento.Procedimento;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.domain.relatorio.Relatorio;
import br.com.meloodontologia.domain.usuario.PerfilUsuario;
import br.com.meloodontologia.domain.usuario.Usuario;
import br.com.meloodontologia.repository.agendamento.AgendamentoRepository;
import br.com.meloodontologia.repository.disponibilidade.BloqueioAgendaRepository;
import br.com.meloodontologia.repository.mensagem.MensagemRepository;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.repository.procedimento.ProcedimentoRepository;
import br.com.meloodontologia.repository.profissional.ProfissionalRepository;
import br.com.meloodontologia.repository.relatorio.RelatorioRepository;
import br.com.meloodontologia.repository.usuario.UsuarioRepository;
import br.com.meloodontologia.service.disponibilidade.GradeExpediente;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.util.UUID;

/**
 * Seed 100% fictício de demonstração em qualquer perfil SOMENTE quando
 * MELO_DEMO_SENHA_DENTISTA e MELO_DEMO_SENHA_PACIENTE estiverem definidas.
 * Datas calculadas de forma relativa ao dia atual no fuso America/Maceio.
 * Senhas nunca ficam no Git nem em logs.
 */
@Component
public class SeedDemoService implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(SeedDemoService.class);

    private static final String EMAIL_PADRAO_DENTISTA = "dentista@demo.meloodontologia.com";
    private static final String EMAIL_PADRAO_PACIENTE = "paciente@demo.meloodontologia.com";

    private static final UUID PROF_MELO = UUID.fromString("33333333-1111-1111-1111-111111111111");
    private static final UUID PROF_CAMILA = UUID.fromString("33333333-2222-2222-2222-222222222222");
    private static final UUID PROC_AVALIACAO = UUID.fromString("22222222-1111-1111-1111-111111111111");
    private static final UUID PROC_LIMPEZA = UUID.fromString("22222222-2222-2222-2222-222222222222");

    private final AutenticacaoService autenticacaoService;
    private final UsuarioRepository usuarioRepository;
    private final ProfissionalRepository profissionalRepository;
    private final ProcedimentoRepository procedimentoRepository;
    private final PacienteRepository pacienteRepository;
    private final AgendamentoRepository agendamentoRepository;
    private final MensagemRepository mensagemRepository;
    private final RelatorioRepository relatorioRepository;
    private final BloqueioAgendaRepository bloqueioRepository;
    private final Clock relogio;
    private final ZoneId zona;

    @Value("${MELO_DEMO_EMAIL_DENTISTA:dentista@demo.meloodontologia.com}")
    private String emailDentista;

    @Value("${MELO_DEMO_SENHA_DENTISTA:}")
    private String senhaDentista;

    @Value("${MELO_DEMO_EMAIL_PACIENTE:paciente@demo.meloodontologia.com}")
    private String emailPaciente;

    @Value("${MELO_DEMO_SENHA_PACIENTE:}")
    private String senhaPaciente;

    public SeedDemoService(AutenticacaoService autenticacaoService,
                           UsuarioRepository usuarioRepository,
                           ProfissionalRepository profissionalRepository,
                           ProcedimentoRepository procedimentoRepository,
                           PacienteRepository pacienteRepository,
                           AgendamentoRepository agendamentoRepository,
                           MensagemRepository mensagemRepository,
                           RelatorioRepository relatorioRepository,
                           BloqueioAgendaRepository bloqueioRepository,
                           Clock relogio, ZoneId zona) {
        this.autenticacaoService = autenticacaoService;
        this.usuarioRepository = usuarioRepository;
        this.profissionalRepository = profissionalRepository;
        this.procedimentoRepository = procedimentoRepository;
        this.pacienteRepository = pacienteRepository;
        this.agendamentoRepository = agendamentoRepository;
        this.mensagemRepository = mensagemRepository;
        this.relatorioRepository = relatorioRepository;
        this.bloqueioRepository = bloqueioRepository;
        this.relogio = relogio;
        this.zona = zona;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        boolean senhasValidas = senhaValida(senhaDentista) && senhaValida(senhaPaciente);
        if (!senhasValidas) {
            log.info("Seed de demonstração ignorado (variáveis de senha não definidas ou inválidas).");
            return;
        }
        String emailD = resolverEmail(emailDentista, EMAIL_PADRAO_DENTISTA);
        String emailP = resolverEmail(emailPaciente, EMAIL_PADRAO_PACIENTE);
        autenticacaoService.cadastrarUsuarioDemo(emailD, senhaDentista, PerfilUsuario.DENTISTA);
        autenticacaoService.cadastrarUsuarioDemo(emailP, senhaPaciente, PerfilUsuario.PACIENTE);

        Usuario dentista = usuarioRepository.findByEmail(emailD).orElse(null);
        Usuario pacienteUsuario = usuarioRepository.findByEmail(emailP).orElse(null);
        if (dentista == null || pacienteUsuario == null) {
            return;
        }
        vincularProfissionais(dentista);

        // Idempotente: dados clínicos do usuário demo são criados junto com o usuário demo.
        if (pacienteRepository.existsByUsuarioId(pacienteUsuario.getId())) {
            log.info("Seed clínico de demonstração já existe; nada a criar.");
            return;
        }
        criarDadosClinicos(pacienteUsuario);
        log.info("Seed de demonstração processado (sem registrar credenciais em log).");
    }

    private void vincularProfissionais(Usuario dentista) {
        // A coluna usuario_id é única: apenas o Dr. Melo representa o usuário DENTISTA demo.
        profissionalRepository.findById(PROF_MELO).ifPresent(profissional -> {
            if (profissional.getUsuario() == null) {
                profissional.vincularUsuario(dentista);
                profissionalRepository.save(profissional);
            }
        });
    }

    private void criarDadosClinicos(Usuario usuario) {
        OffsetDateTime agora = OffsetDateTime.now(relogio);
        LocalDate hoje = LocalDate.now(relogio);
        Profissional melo = profissionalRepository.findById(PROF_MELO).orElse(null);
        Profissional camila = profissionalRepository.findById(PROF_CAMILA).orElse(null);
        Procedimento avaliacao = procedimentoRepository.findById(PROC_AVALIACAO).orElse(null);
        Procedimento limpeza = procedimentoRepository.findById(PROC_LIMPEZA).orElse(null);
        if (melo == null || camila == null || avaliacao == null || limpeza == null) {
            return;
        }

        Paciente lucas = pacienteRepository.save(new Paciente(
            UUID.randomUUID(), usuario, "Lucas Andrade", "111.444.777-35",
            "(79) 99911-2233", usuario.getEmail(), LocalDate.of(1992, 4, 18),
            false, "Ambiente calmo e sem música", "Nenhuma alergia conhecida", null, agora));

        criarBloqueiosExemplo(hoje, agora, camila);
        criarConsultas(lucas, melo, avaliacao, limpeza, hoje, agora);
        criarMensagens(lucas, agora);
        criarRelatorio(lucas, melo, hoje.minusDays(45), agora);
    }

    private void criarBloqueiosExemplo(LocalDate hoje, OffsetDateTime agora, Profissional camila) {
        LocalDate bloqueioGlobal = proximoDiaNaoDomingo(hoje.plusDays(3));
        LocalDate bloqueioCamila = proximoDiaNaoDomingo(hoje.plusDays(8));
        bloqueioRepository.save(new BloqueioAgenda(UUID.randomUUID(), null, bloqueioGlobal,
            "Reunião de equipe e manutenção dos equipamentos", agora));
        bloqueioRepository.save(new BloqueioAgenda(UUID.randomUUID(), camila, bloqueioCamila,
            "Atendimento externo", agora));
    }

    private void criarConsultas(Paciente lucas, Profissional melo, Procedimento avaliacao,
                                Procedimento limpeza, LocalDate hoje, OffsetDateTime agora) {
        LocalDate consultaPassada = hoje.minusDays(45);
        while (GradeExpediente.estaFechado(consultaPassada)) {
            consultaPassada = consultaPassada.minusDays(1);
        }
        agendamentoRepository.save(new Agendamento(
            UUID.randomUUID(), lucas, melo, avaliacao,
            LocalDateTime.of(consultaPassada, LocalTime.of(9, 30)).atZone(zona).toOffsetDateTime(),
            avaliacao.getDuracaoMinutos(), StatusAgendamento.CONCLUIDA,
            "Check-up inicial realizado sem intercorrências.", agora));

        LocalDate proxima = proximoDiaDisponivel(hoje);
        agendamentoRepository.save(new Agendamento(
            UUID.randomUUID(), lucas, melo, limpeza,
            LocalDateTime.of(proxima, LocalTime.of(9, 30)).atZone(zona).toOffsetDateTime(),
            limpeza.getDuracaoMinutos(), StatusAgendamento.PROXIMA,
            "Limpeza e profilaxia de rotina.", agora));
    }

    private LocalDate proximoDiaDisponivel(LocalDate hoje) {
        LocalDate candidato = hoje.plusDays(1);
        for (int tentativa = 0; tentativa < 30; tentativa++) {
            if (!GradeExpediente.estaFechado(candidato)
                && !bloqueioRepository.existsByData(candidato)) {
                return candidato;
            }
            candidato = candidato.plusDays(1);
        }
        return proximoDiaNaoDomingo(hoje.plusDays(1));
    }

    private LocalDate proximoDiaNaoDomingo(LocalDate data) {
        return data.getDayOfWeek() == DayOfWeek.SUNDAY ? data.plusDays(1) : data;
    }

    private void criarMensagens(Paciente lucas, OffsetDateTime agora) {
        mensagemRepository.save(new Mensagem(UUID.randomUUID(), lucas, RemetenteMensagem.CLINICA,
            "Olá, Lucas! Seja bem-vindo à Melo Odontologia. Estamos aqui para tirar dúvidas ou ajudar com o seu agendamento.",
            agora.minusDays(2).withHour(10).withMinute(15).withSecond(0).withNano(0)));
        mensagemRepository.save(new Mensagem(UUID.randomUUID(), lucas, RemetenteMensagem.PACIENTE,
            "Oi! Gostaria de saber se preciso fazer algum preparo antes da limpeza.",
            agora.minusDays(1).withHour(14).withMinute(30).withSecond(0).withNano(0)));
    }

    private void criarRelatorio(Paciente lucas, Profissional melo, LocalDate data, OffsetDateTime agora) {
        relatorioRepository.save(new Relatorio(UUID.randomUUID(), lucas, melo,
            "Avaliação Inicial — Check-up Preventivo", data,
            "Exame clínico e orientação de higiene bucal. Gengivas sem sinais de inflamação; "
                + "plano de prevenção com profilaxia semestral e acompanhamento da escovação.", agora));
    }

    private boolean senhaValida(String senha) {
        return senha != null && senha.length() >= 8 && senha.length() <= 64;
    }

    private String resolverEmail(String valor, String padrao) {
        return valor != null && !valor.isBlank() ? valor.trim() : padrao;
    }
}
