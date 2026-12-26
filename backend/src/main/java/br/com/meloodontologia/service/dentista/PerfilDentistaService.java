package br.com.meloodontologia.service.dentista;

import br.com.meloodontologia.domain.clinica.Clinica;
import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.dto.dentista.PerfilProfissionalRequest;
import br.com.meloodontologia.dto.dentista.PerfilProfissionalResponse;
import br.com.meloodontologia.exception.RecursoNaoEncontradoException;
import br.com.meloodontologia.repository.clinica.ClinicaRepository;
import br.com.meloodontologia.service.autorizacao.AutorizacaoDentistaService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.OffsetDateTime;
import java.util.UUID;

@Service
public class PerfilDentistaService {

    private final ClinicaRepository clinicaRepository;
    private final AutorizacaoDentistaService autorizacaoDentistaService;
    private final Clock relogio;

    public PerfilDentistaService(ClinicaRepository clinicaRepository,
                                 AutorizacaoDentistaService autorizacaoDentistaService, Clock relogio) {
        this.clinicaRepository = clinicaRepository;
        this.autorizacaoDentistaService = autorizacaoDentistaService;
        this.relogio = relogio;
    }

    @Transactional(readOnly = true)
    public PerfilProfissionalResponse obter(UUID usuarioId) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        return paraResponse(profissional, buscarClinica());
    }

    @Transactional
    public PerfilProfissionalResponse atualizar(UUID usuarioId, PerfilProfissionalRequest request) {
        Profissional profissional = autorizacaoDentistaService.obterProfissionalAutenticado(usuarioId);
        Clinica clinica = buscarClinica();
        OffsetDateTime agora = OffsetDateTime.now(relogio);

        profissional.atualizarDadosProfissionais(
            request.nome().trim(), request.nomeExibicao().trim(), request.cro().trim(),
            request.especialidade().trim(),
            request.abordagem() == null ? null : request.abordagem().trim(), agora);
        clinica.atualizarDados(
            request.clinicaNome().trim(), request.endereco().trim(),
            request.horarioFuncionamento().trim(), request.telefone().trim(),
            request.email().trim(), request.duracaoPadraoMinutos(), agora);

        clinicaRepository.save(clinica);
        return paraResponse(profissional, clinica);
    }

    private Clinica buscarClinica() {
        return clinicaRepository.findFirstBy()
            .orElseThrow(() -> new RecursoNaoEncontradoException("Dados da clínica não encontrados."));
    }

    private PerfilProfissionalResponse paraResponse(Profissional profissional, Clinica clinica) {
        return new PerfilProfissionalResponse(
            profissional.getId(), profissional.getNome(), profissional.getNomeExibicao(),
            profissional.getCro(), profissional.getEspecialidade(), profissional.getAbordagem(),
            clinica.getId(), clinica.getNome(), clinica.getEndereco(),
            clinica.getHorarioFuncionamento(), clinica.getTelefone(), clinica.getEmail(),
            clinica.getDuracaoPadraoMinutos()
        );
    }
}
