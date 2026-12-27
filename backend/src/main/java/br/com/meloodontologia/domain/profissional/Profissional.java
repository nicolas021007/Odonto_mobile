package br.com.meloodontologia.domain.profissional;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import br.com.meloodontologia.domain.usuario.Usuario;

import java.time.OffsetDateTime;
import java.util.UUID;

@Entity
@Table(name = "profissionais")
public class Profissional {

    @Id
    private UUID id;

    @OneToOne
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @Column(name = "nome", nullable = false, length = 150)
    private String nome;

    @Column(name = "nome_exibicao", nullable = false, length = 150)
    private String nomeExibicao;

    @Column(name = "cro", nullable = false, length = 30)
    private String cro;

    @Column(name = "especialidade", nullable = false, length = 150)
    private String especialidade;

    @Column(name = "abordagem", columnDefinition = "TEXT")
    private String abordagem;

    @Column(name = "criado_em", nullable = false)
    private OffsetDateTime criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private OffsetDateTime atualizadoEm;

    protected Profissional() {
    }

    public Profissional(UUID id, Usuario usuario, String nome, String nomeExibicao, String cro,
                        String especialidade, String abordagem, OffsetDateTime agora) {
        this.id = id;
        this.usuario = usuario;
        this.nome = nome;
        this.nomeExibicao = nomeExibicao;
        this.cro = cro;
        this.especialidade = especialidade;
        this.abordagem = abordagem;
        this.criadoEm = agora;
        this.atualizadoEm = agora;
    }

    public void vincularUsuario(Usuario usuario) {
        this.usuario = usuario;
    }

    public void atualizarDadosProfissionais(String nome, String nomeExibicao, String cro,
                                            String especialidade, String abordagem, OffsetDateTime agora) {
        this.nome = nome;
        this.nomeExibicao = nomeExibicao;
        this.cro = cro;
        this.especialidade = especialidade;
        if (abordagem != null) {
            this.abordagem = abordagem;
        }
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

    public String getNomeExibicao() {
        return nomeExibicao;
    }

    public String getCro() {
        return cro;
    }

    public String getEspecialidade() {
        return especialidade;
    }

    public String getAbordagem() {
        return abordagem;
    }

    public OffsetDateTime getCriadoEm() {
        return criadoEm;
    }

    public OffsetDateTime getAtualizadoEm() {
        return atualizadoEm;
    }
}
