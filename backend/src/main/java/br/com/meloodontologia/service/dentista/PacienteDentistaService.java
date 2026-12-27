package br.com.meloodontologia.service.dentista;

import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.dentista.ObservacoesClinicasRequest;
import br.com.meloodontologia.dto.dentista.PacienteDentistaRequest;
import br.com.meloodontologia.dto.dentista.PacienteDentistaResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.exception.RegraDeNegocioException;
import br.com.meloodontologia.mapper.dentista.PacienteDentistaMapper;
import br.com.meloodontologia.repository.paciente.PacienteRepository;
import br.com.meloodontologia.service.autorizacao.AutorizacaoDentistaService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Random;
import java.util.UUID;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

@Service
public class PacienteDentistaService {

    private static final String EMAIL_PADRAO = "contato@meloodontologia.com.br";
    private static final String OBSERVACAO_PADRAO = "Sem observações adicionais.";

    private final PacienteRepository pacienteRepository;
    private final AutorizacaoDentistaService autorizacaoDentistaService;
    private final PacienteDentistaMapper mapper;
    private final Clock relogio;

    public PacienteDentistaService(PacienteRepository pacienteRepository,
                                   AutorizacaoDentistaService autorizacaoDentistaService,
                                   PacienteDentistaMapper mapper, Clock relogio) {
        this.pacienteRepository = pacienteRepository;
        this.autorizacaoDentistaService = autorizacaoDentistaService;
        this.mapper = mapper;
        this.relogio = relogio;
    }

    @Transactional(readOnly = true)
    public List<PacienteDentistaResponse> listar(UUID usuarioId, String busca) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        String termo = busca == null ? "" : busca.trim();
        return pacienteRepository.buscarDoProfissional(profissional.getId(), termo)
            .stream().map(mapper::paraResponse).toList();
    }

    @Transactional
    public PacienteDentistaResponse criar(UUID usuarioId, PacienteDentistaRequest request) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        String cpf = request.cpf() == null || request.cpf().isBlank()
            ? gerarCpfFicticio() : request.cpf().trim();
        if (pacienteRepository.existsByCpf(cpf)) {
            throw new RegraDeNegocioException("Este CPF já possui cadastro.");
        }

        OffsetDateTime agora = OffsetDateTime.now(relogio);
        String observacoes = request.observacoesClinicas() == null || request.observacoesClinicas().isBlank()
            ? OBSERVACAO_PADRAO : request.observacoesClinicas().trim();
        Paciente paciente = new Paciente(
            UUID.randomUUID(), null, request.nome().trim(), cpf, request.telefone().trim(),
            EMAIL_PADRAO, request.dataNascimento(), true, request.preferenciaConforto(),
            request.alergias().trim(), observacoes, agora);
        paciente.definirCriador(profissional);

        return mapper.paraResponse(pacienteRepository.save(paciente));
    }

    @Transactional
    public PacienteDentistaResponse atualizarObservacoesClinicas(UUID usuarioId, UUID pacienteId,
                                                                 ObservacoesClinicasRequest request) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        autorizacaoDentistaService.verificarPacienteDoProfissional(pacienteId, profissional.getId());
        Paciente paciente = pacienteRepository.findById(pacienteId)
            .orElseThrow(() -> new RecursoNaoEncontradoException("Paciente não encontrado."));
        paciente.atualizarObservacoesClinicas(request.observacoes().trim(), OffsetDateTime.now(relogio));
        return mapper.paraResponse(pacienteRepository.save(paciente));
    }

    /** CPF fictício válido gerado no servidor quando o formulário não informa CPF. */
    private String gerarCpfFicticio() {
        Random aleatorio = new Random();
        for (int tentativa = 0; tentativa < 50; tentativa++) {
            int[] digitos = new int[11];
            for (int i = 0; i < 9; i++) {
                digitos[i] = aleatorio.nextInt(10);
            }
            digitos[9] = digitoVerificador(digitos, 9);
            digitos[10] = digitoVerificador(digitos, 10);
            String numeros = IntStream.of(digitos).mapToObj(String::valueOf)
                .collect(Collectors.joining());
            String formatado = numeros.substring(0, 3) + "." + numeros.substring(3, 6)
                + "." + numeros.substring(6, 9) + "-" + numeros.substring(9);
            if (!pacienteRepository.existsByCpf(formatado)) {
                return formatado;
            }
        }
        throw new RegraDeNegocioException("Não foi possível gerar um CPF fictício único. Informe um CPF.");
    }

    private int digitoVerificador(int[] digitos, int posicao) {
        int soma = 0;
        for (int i = 0; i < posicao; i++) {
            soma += digitos[i] * (posicao + 1 - i);
        }
        int resto = soma % 11;
        return resto < 2 ? 0 : 11 - resto;
    }
}
