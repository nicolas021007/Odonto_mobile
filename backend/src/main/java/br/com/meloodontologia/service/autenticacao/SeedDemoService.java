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
import java.util.ArrayList;
import java.util.List;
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
    private static final UUID PROC_ORTODONTIA = UUID.fromString("22222222-3333-3333-3333-333333333333");
    private static final UUID PROC_ESTETICA = UUID.fromString("22222222-4444-4444-4444-444444444444");
    private static final String CPF_MARIANA = "222.555.888-14";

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

        OffsetDateTime agora = OffsetDateTime.now(relogio);
        LocalDate hoje = LocalDate.now(relogio.withZone(zona));
        Profissional camila = profissionalRepository.findById(PROF_CAMILA).orElse(null);
        criarBloqueiosExemplo(hoje, agora, camila);
        semearDadosDentista(hoje, agora);

        // Idempotente: dados clínicos do usuário demo são criados junto com o usuário demo.
        if (pacienteRepository.existsByUsuarioId(pacienteUsuario.getId())) {
            log.info("Seed clínico de demonstração já existe; nada a criar.");
            return;
        }
        criarDadosClinicos(pacienteUsuario, camila);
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

    private void criarDadosClinicos(Usuario usuario, Profissional camila) {
        OffsetDateTime agora = OffsetDateTime.now(relogio);
        LocalDate hoje = LocalDate.now(relogio.withZone(zona));
        Profissional melo = profissionalRepository.findById(PROF_MELO).orElse(null);
        Procedimento avaliacao = procedimentoRepository.findById(PROC_AVALIACAO).orElse(null);
        Procedimento limpeza = procedimentoRepository.findById(PROC_LIMPEZA).orElse(null);
        if (melo == null || camila == null || avaliacao == null || limpeza == null) {
            return;
        }

        Paciente lucas = pacienteRepository.save(new Paciente(
            UUID.randomUUID(), usuario, "Lucas Andrade", "111.444.777-35",
            "(79) 99911-2233", usuario.getEmail(), LocalDate.of(1992, 4, 18),
            false, "Ambiente calmo e sem música", "Nenhuma alergia conhecida",
            "Acompanhamento preventivo semestral. Prefere atendimento pela manhã.", agora));

        criarConsultas(lucas, melo, avaliacao, limpeza, hoje, agora);
        criarMensagens(lucas, agora);
        criarRelatorio(lucas, melo, hoje.minusDays(45), agora);
    }

    private void criarBloqueiosExemplo(LocalDate hoje, OffsetDateTime agora, Profissional camila) {
        if (bloqueioRepository.count() > 0 || camila == null) {
            return;
        }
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

    /** Dados fictícios de demonstração para o painel do dentista (datas relativas, idempotente). */
    private void semearDadosDentista(LocalDate hoje, OffsetDateTime agora) {
        if (pacienteRepository.existsByCpf(CPF_MARIANA)) {
            return;
        }
        Profissional melo = profissionalRepository.findById(PROF_MELO).orElse(null);
        Procedimento avaliacao = procedimentoRepository.findById(PROC_AVALIACAO).orElse(null);
        Procedimento limpeza = procedimentoRepository.findById(PROC_LIMPEZA).orElse(null);
        Procedimento ortodontia = procedimentoRepository.findById(PROC_ORTODONTIA).orElse(null);
        Procedimento estetica = procedimentoRepository.findById(PROC_ESTETICA).orElse(null);
        if (melo == null || avaliacao == null || limpeza == null || ortodontia == null || estetica == null) {
            return;
        }

        Paciente mariana = criarPacienteDemo("Mariana Costa", CPF_MARIANA, "(79) 99922-3344",
            LocalDate.of(1988, 7, 12), "Penicilina",
            "Sensibilidade a anestésico; preferir atendimento pela manhã e explicação detalhada.", melo, agora);
        Paciente pedro = criarPacienteDemo("Pedro Almeida", "333.666.999-20", "(79) 99933-4455",
            LocalDate.of(1980, 11, 3), "Sem alergia",
            "Histórico de bruxismo; orientar uso de placa miorrelaxante e revisão anual.", melo, agora);
        Paciente juliana = criarPacienteDemo("Juliana Ribeiro", "444.777.111-36", "(79) 99944-5566",
            LocalDate.of(1995, 2, 24), "Látex",
            "Prefere consultas no turno da tarde; acompanhamento ortodôntico em andamento.", melo, agora);
        Paciente rafael = criarPacienteDemo("Rafael Souza", "555.888.222-42", "(79) 99955-6677",
            LocalDate.of(2001, 9, 9), "Sem alergia",
            "Profilaxia semestral e reforço de escovação interdental.", melo, agora);

        List<LocalDate> datasPassadas = datasLivres(hoje.minusDays(1), -1, 3);
        criarConsulta(mariana, melo, limpeza, datasPassadas.get(0), LocalTime.of(9, 0),
            StatusAgendamento.CONCLUIDA, "Profilaxia realizada sem intercorrências.", agora);
        criarConsulta(pedro, melo, avaliacao, datasPassadas.get(1), LocalTime.of(10, 30),
            StatusAgendamento.CONCLUIDA, "Avaliação de bruxismo e orientação de placa.", agora);
        criarConsulta(juliana, melo, ortodontia, datasPassadas.get(2), LocalTime.of(14, 0),
            StatusAgendamento.CONCLUIDA, "Ajuste de alinhadores e revisão gengival.", agora);

        // Começa um dia depois da consulta futura do Lucas para não disputar o mesmo horário.
        List<LocalDate> datasFuturas = datasLivres(proximoDiaDisponivel(hoje).plusDays(1), 1, 3);
        criarConsulta(mariana, melo, estetica, datasFuturas.get(0), LocalTime.of(10, 30),
            StatusAgendamento.PROXIMA, "Clareamento com acompanhamento de sensibilidade.", agora);
        criarConsulta(pedro, melo, limpeza, datasFuturas.get(1), LocalTime.of(14, 0),
            StatusAgendamento.PROXIMA, "Limpeza e revisão da placa miorrelaxante.", agora);
        criarConsulta(rafael, melo, avaliacao, datasFuturas.get(2), LocalTime.of(15, 30),
            StatusAgendamento.PROXIMA, "Check-up preventivo de rotina.", agora);

        relatorioRepository.save(new Relatorio(UUID.randomUUID(), mariana, melo,
            "Profilaxia & Orientação de Higiene", datasPassadas.get(0),
            "Remoção de tártaro e polimento. Gengiva sem sinais de inflamação; reforçada escovação "
                + "com fio dental e controle de sensibilidade.", agora));
        relatorioRepository.save(new Relatorio(UUID.randomUUID(), pedro, melo,
            "Avaliação de Bruxismo", datasPassadas.get(1),
            "Registrado desgaste oclusal leve. Indicada placa miorrelaxante noturna e reavaliação em 90 dias.", agora));
        relatorioRepository.save(new Relatorio(UUID.randomUUID(), juliana, melo,
            "Manutenção Ortodôntica", datasPassadas.get(2),
            "Ajuste de alinhadores concluído, sem desconforto. Orientado uso contínuo e higienização após refeições.", agora));
    }

    private Paciente criarPacienteDemo(String nome, String cpf, String telefone, LocalDate nascimento,
                                       String alergias, String observacoes, Profissional melo,
                                       OffsetDateTime agora) {
        Paciente paciente = new Paciente(UUID.randomUUID(), null, nome, cpf, telefone,
            "contato@meloodontologia.com.br", nascimento, false, null, alergias, observacoes, agora);
        paciente.definirCriador(melo);
        return pacienteRepository.save(paciente);
    }

    private void criarConsulta(Paciente paciente, Profissional profissional, Procedimento procedimento,
                               LocalDate data, LocalTime hora, StatusAgendamento status,
                               String observacoes, OffsetDateTime agora) {
        agendamentoRepository.save(new Agendamento(
            UUID.randomUUID(), paciente, profissional, procedimento,
            LocalDateTime.of(data, hora).atZone(zona).toOffsetDateTime(),
            procedimento.getDuracaoMinutos(), status, observacoes, agora));
    }

    private List<LocalDate> datasLivres(LocalDate inicio, int passo, int quantidade) {
        List<LocalDate> datas = new ArrayList<>();
        LocalDate candidato = inicio;
        while (datas.size() < quantidade) {
            if (!GradeExpediente.estaFechado(candidato)
                && !bloqueioRepository.existsByData(candidato)) {
                datas.add(candidato);
            }
            candidato = candidato.plusDays(passo);
        }
        return datas;
    }

    private boolean senhaValida(String senha) {
        return senha != null && senha.length() >= 8 && senha.length() <= 64;
    }

    private String resolverEmail(String valor, String padrao) {
        return valor != null && !valor.isBlank() ? valor.trim() : padrao;
    }
}
