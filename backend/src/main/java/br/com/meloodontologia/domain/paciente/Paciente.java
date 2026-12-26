package br.com.meloodontologia.domain.paciente;

import br.com.meloodontologia.domain.profissional.Profissional;
import br.com.meloodontologia.domain.usuario.Usuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "pacientes")
public class Paciente {

    @Id
    private UUID id;

    @OneToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(name = "nome", nullable = false, length = 150)
    private String nome;

    @Column(name = "cpf", nullable = false, length = 14)
    private String cpf;

    @Column(name = "telefone", nullable = false, length = 20)
    private String telefone;

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "data_nascimento", nullable = false)
    private LocalDate dataNascimento;

    @Column(name = "primeira_consulta", nullable = false)
    private boolean primeiraConsulta = true;

    @Column(name = "preferencia_conforto", length = 255)
    private String preferenciaConforto;

    @Column(name = "alergias", columnDefinition = "TEXT")
    private String alergias;

    @Column(name = "observacoes_clinicas", columnDefinition = "TEXT")
    private String observacoesClinicas;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "criado_por_profissional_id")
    private Profissional criadoPorProfissional;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    protected Paciente() {
    }

    public Paciente(UUID id, Usuario usuario, String nome, String cpf, String telefone, String email,
                    LocalDate dataNascimento, boolean primeiraConsulta, String preferenciaConforto,
                    String alergias, String observacoesClinicas, OffsetDateTime agora) {
        this.id = id;
        this.usuario = usuario;
        this.nome = nome;
        this.cpf = cpf;
        this.telefone = telefone;
        this.email = email;
        this.dataNascimento = dataNascimento;
        this.primeiraConsulta = primeiraConsulta;
        this.preferenciaConforto = preferenciaConforto;
        this.alergias = alergias;
        this.observacoesClinicas = observacoesClinicas;
        this.criadoEm = agora;
        this.atualizadoEm = agora;
    }

    public void atualizarDados(String nome, String cpf, String telefone, LocalDate dataNascimento,
                               boolean primeiraConsulta, String preferenciaConforto, OffsetDateTime agora) {
        this.nome = nome;
        this.cpf = cpf;
        this.telefone = telefone;
        this.dataNascimento = dataNascimento;
        this.primeiraConsulta = primeiraConsulta;
        if (preferenciaConforto != null) {
            this.preferenciaConforto = preferenciaConforto;
        }
        this.atualizadoEm = agora;
    }

    public void atualizarPreferenciaConforto(String preferencia, OffsetDateTime agora) {
        this.preferenciaConforto = preferencia;
        this.atualizadoEm = agora;
    }

    public void definirCriador(Profissional profissional) {
        this.criadoPorProfissional = profissional;
    }

    public void atualizarObservacoesClinicas(String observacoes, OffsetDateTime agora) {
        this.observacoesClinicas = observacoes;
        this.atualizadoEm = agora;
    }

    public UUID getId() {
        return id;
    }

    public Usuario getUsuario() {
        return usuario;
    }

    public String getNome() {
        return nome;
    }

    public String getCpf() {
        return cpf;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getEmail() {
        return email;
    }

    public LocalDate getDataNascimento() {
        return dataNascimento;
    }

    public boolean isPrimeiraConsulta() {
        return primeiraConsulta;
    }

    public String getPreferenciaConforto() {
        return preferenciaConforto;
    }

    public String getAlergias() {
        return alergias;
    }

    public String getObservacoesClinicas() {
        return observacoesClinicas;
    }

    public Profissional getCriadoPorProfissional() {
        return criadoPorProfissional;
    }

    public OffsetDateTime getCriadoEm() {
        return criadoEm;
    }

    public OffsetDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
}
