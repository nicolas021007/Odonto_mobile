package br.com.meloodontologia.domain.mensagem;

import br.com.meloodontologia.domain.paciente.Paciente;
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
@Table(name = "mensagens")
public class Mensagem {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "paciente_id", nullable = false)
    private Paciente paciente;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "profissional_id")
    private Profissional profissional;

    @Enumerated(EnumType.STRING)
    @Column(name = "remetente", nullable = false, length = 20)
    private RemetenteMensagem remetente;

    @Column(name = "texto", nullable = false, columnDefinition = "TEXT")
    private String texto;

    @Column(name = "enviada_em", nullable = false)
    private OffsetDateTime enviadaEm;

    protected Mensagem() {
    }

    public Mensagem(UUID id, Paciente paciente, RemetenteMensagem remetente, String texto,
                    OffsetDateTime enviadaEm) {
        this(id, paciente, null, remetente, texto, enviadaEm);
    }

    public Mensagem(UUID id, Paciente paciente, Profissional profissional, RemetenteMensagem remetente,
                    String texto, OffsetDateTime enviadaEm) {
        this.id = id;
        this.paciente = paciente;
        this.profissional = profissional;
        this.remetente = remetente;
        this.texto = texto;
        this.enviadaEm = enviadaEm;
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

    public RemetenteMensagem getRemetente() {
        return remetente;
    }

    public String getTexto() {
        return texto;
    }

    public OffsetDateTime getEnviadaEm() {
        return enviadaEm;
    }
}
