package br.com.meloodontologia.domain.agendamento;

import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.procedimento.Procedimento;
import br.com.meloodontologia.domain.profissional.Profissional;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "agendamentos")
public class Agendamento {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paciente_id", nullable = false)
    private Paciente paciente;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "profissional_id", nullable = false)
    private Profissional profissional;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "procedimento_id", nullable = false)
    private Procedimento procedimento;

    @Column(name = "data_hora_inicio", nullable = false)
    private OffsetDateTime dataHoraInicio;

    @Column(name = "duracao_minutos", nullable = false)
    private Integer duracaoMinutos;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private StatusAgendamento status;

    @Column(name = "observacoes", columnDefinition = "TEXT")
    private String observacoes;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    protected Agendamento() {
    }

    public Agendamento(UUID id, Paciente paciente, Profissional profissional, Procedimento procedimento,
                       OffsetDateTime dataHoraInicio, Integer duracaoMinutos, StatusAgendamento status,
                       String observacoes, OffsetDateTime agora) {
        this.id = id;
        this.paciente = paciente;
        this.profissional = profissional;
        this.procedimento = procedimento;
        this.dataHoraInicio = dataHoraInicio;
        this.duracaoMinutos = duracaoMinutos;
        this.status = status;
        this.observacoes = observacoes;
        this.criadoEm = agora;
        this.atualizadoEm = agora;
    }

    public OffsetDateTime getDataHoraFim() {
        return dataHoraInicio.plusMinutes(duracaoMinutos);
    }

    public boolean sobrepoe(OffsetDateTime inicio, OffsetDateTime fim) {
        return status == StatusAgendamento.PROXIMA
            && this.dataHoraInicio.isBefore(fim)
            && getDataHoraFim().isAfter(inicio);
    }

    public UUID getId() {
        return id;
    }

    public Paciente getPaciente() {
        return paciente;
    }

    public Profissional getProfissional() {
        return profissional;
    }

    public Procedimento getProcedimento() {
        return procedimento;
    }

    public OffsetDateTime getDataHoraInicio() {
        return dataHoraInicio;
    }

    public Integer getDuracaoMinutos() {
        return duracaoMinutos;
    }

    public StatusAgendamento getStatus() {
        return status;
    }

    public String getObservacoes() {
        return observacoes;
    }

    public OffsetDateTime getCriadoEm() {
        return criadoEm;
    }

    public OffsetDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
}
