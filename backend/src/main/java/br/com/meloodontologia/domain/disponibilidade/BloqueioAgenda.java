package br.com.meloodontologia.domain.disponibilidade;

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
@Table(name = "bloqueios_agenda")
public class BloqueioAgenda {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profissional_id")
    private Profissional profissional;

    @Column(name = "data", nullable = false)
    private LocalDate data;

    @Column(name = "motivo", nullable = false, length = 150)
    private String motivo;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    protected BloqueioAgenda() {
    }

    public BloqueioAgenda(UUID id, Profissional profissional, LocalDate data, String motivo,
                          OffsetDateTime criadoEm) {
        this.id = id;
        this.profissional = profissional;
        this.data = data;
        this.motivo = motivo;
        this.criadoEm = criadoEm;
    }

    public UUID getId() {
        return id;
    }

    public Profissional getProfissional() {
        return profissional;
    }

    public LocalDate getData() {
        return data;
    }

    public String getMotivo() {
        return motivo;
    }

    public OffsetDateTime getCriadoEm() {
        return criadoEm;
    }
}
