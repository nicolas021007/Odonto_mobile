package br.com.meloodontologia.domain.relatorio;

import br.com.meloodontologia.domain.paciente.Paciente;
import br.com.meloodontologia.domain.profissional.Profissional;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "relatorios")
public class Relatorio {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paciente_id", nullable = false)
    private Paciente paciente;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "profissional_id", nullable = false)
    private Profissional profissional;

    @Column(name = "titulo", nullable = false, length = 200)
    private String titulo;

    @Column(name = "data_relatorio", nullable = false)
    private LocalDate dataRelatorio;

    @Column(name = "resumo", nullable = false, columnDefinition = "TEXT")
    private String resumo;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    protected Relatorio() {
    }

    public Relatorio(UUID id, Paciente paciente, Profissional profissional, String titulo,
                     LocalDate dataRelatorio, String resumo, OffsetDateTime agora) {
        this.id = id;
        this.paciente = paciente;
        this.profissional = profissional;
        this.titulo = titulo;
        this.dataRelatorio = dataRelatorio;
        this.resumo = resumo;
        this.criadoEm = agora;
        this.atualizadoEm = agora;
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

    public String getTitulo() {
        return titulo;
    }

    public LocalDate getDataRelatorio() {
        return dataRelatorio;
    }

    public String getResumo() {
        return resumo;
    }

    public OffsetDateTime getCriadoEm() {
        return criadoEm;
    }

    public OffsetDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
}
