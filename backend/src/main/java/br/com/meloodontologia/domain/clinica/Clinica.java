package br.com.meloodontologia.domain.clinica;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "clinica")
public class Clinica {

    @Id
    private UUID id;

    @Column(name = "nome", nullable = false, length = 150)
    private String nome;

    @Column(name = "endereco", nullable = false, length = 255)
    private String endereco;

    @Column(name = "horario_funcionamento", nullable = false, length = 150)
    private String horarioFuncionamento;

    @Column(name = "telefone", nullable = false, length = 20)
    private String telefone;

    @Column(name = "email", nullable = false, length = 255)
    private String email;

    @Column(name = "duracao_padrao_minutos", nullable = false)
    private Integer duracaoPadraoMinutos;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    protected Clinica() {
    }

    public void atualizarDados(String nome, String endereco, String horarioFuncionamento,
                               String telefone, String email, Integer duracaoPadraoMinutos,
                               OffsetDateTime agora) {
        this.nome = nome;
        this.endereco = endereco;
        this.horarioFuncionamento = horarioFuncionamento;
        this.telefone = telefone;
        this.email = email;
        this.duracaoPadraoMinutos = duracaoPadraoMinutos;
        this.atualizadoEm = agora;
    }

    public UUID getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getEndereco() {
        return endereco;
    }

    public String getHorarioFuncionamento() {
        return horarioFuncionamento;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getEmail() {
        return email;
    }

    public Integer getDuracaoPadraoMinutos() {
        return duracaoPadraoMinutos;
    }

    public OffsetDateTime getCriadoEm() {
        return criadoEm;
    }

    public OffsetDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
}
