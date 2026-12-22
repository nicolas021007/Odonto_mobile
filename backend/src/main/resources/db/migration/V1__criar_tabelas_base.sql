-- V1: tabelas base do sistema Melo Odontologia
-- Convenções: nomes em português, snake_case, plural. UUIDs gerados na camada de serviço.

CREATE TABLE usuarios (
    id              UUID PRIMARY KEY,
    email           VARCHAR(255) NOT NULL,
    senha_hash      VARCHAR(255) NOT NULL,
    perfil          VARCHAR(20)  NOT NULL,
    ativo           BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em   TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uk_usuarios_email UNIQUE (email),
    CONSTRAINT ck_usuarios_perfil CHECK (perfil IN ('PACIENTE', 'DENTISTA'))
);

CREATE TABLE profissionais (
    id              UUID PRIMARY KEY,
    usuario_id      UUID,
    nome            VARCHAR(150) NOT NULL,
    nome_exibicao   VARCHAR(150) NOT NULL,
    cro             VARCHAR(30)  NOT NULL,
    especialidade   VARCHAR(150) NOT NULL,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em   TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uk_profissionais_cro UNIQUE (cro),
    CONSTRAINT uk_profissionais_usuario UNIQUE (usuario_id),
    CONSTRAINT fk_profissionais_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE TABLE pacientes (
    id                  UUID PRIMARY KEY,
    usuario_id          UUID,
    nome                VARCHAR(150) NOT NULL,
    cpf                 VARCHAR(14)  NOT NULL,
    telefone            VARCHAR(20)  NOT NULL,
    email               VARCHAR(255) NOT NULL,
    data_nascimento     DATE         NOT NULL,
    primeira_consulta   BOOLEAN      NOT NULL DEFAULT TRUE,
    preferencia_conforto VARCHAR(255),
    alergias            TEXT,
    observacoes_clinicas TEXT,
    criado_em           TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uk_pacientes_cpf UNIQUE (cpf),
    CONSTRAINT uk_pacientes_usuario UNIQUE (usuario_id),
    CONSTRAINT fk_pacientes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE TABLE procedimentos (
    id              UUID PRIMARY KEY,
    titulo          VARCHAR(150) NOT NULL,
    duracao_minutos INTEGER      NOT NULL,
    selo            VARCHAR(60),
    descricao       TEXT         NOT NULL,
    dica_cuidado    TEXT,
    ativo           BOOLEAN      NOT NULL DEFAULT TRUE,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em   TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT ck_procedimentos_duracao CHECK (duracao_minutos > 0)
);

CREATE TABLE agendamentos (
    id              UUID PRIMARY KEY,
    paciente_id     UUID         NOT NULL,
    profissional_id UUID         NOT NULL,
    procedimento_id UUID         NOT NULL,
    data_hora_inicio TIMESTAMP WITH TIME ZONE NOT NULL,
    duracao_minutos INTEGER      NOT NULL,
    status          VARCHAR(20)  NOT NULL,
    observacoes     TEXT,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em   TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_agendamentos_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes (id),
    CONSTRAINT fk_agendamentos_profissional FOREIGN KEY (profissional_id) REFERENCES profissionais (id),
    CONSTRAINT fk_agendamentos_procedimento FOREIGN KEY (procedimento_id) REFERENCES procedimentos (id),
    CONSTRAINT ck_agendamentos_status CHECK (status IN ('PROXIMA', 'CONCLUIDA', 'CANCELADA')),
    CONSTRAINT ck_agendamentos_duracao CHECK (duracao_minutos > 0)
);

CREATE INDEX idx_agendamentos_profissional_data ON agendamentos (profissional_id, data_hora_inicio);
CREATE INDEX idx_agendamentos_paciente_data ON agendamentos (paciente_id, data_hora_inicio);
CREATE INDEX idx_agendamentos_status ON agendamentos (status);

CREATE TABLE relatorios (
    id              UUID PRIMARY KEY,
    paciente_id     UUID         NOT NULL,
    profissional_id UUID         NOT NULL,
    titulo          VARCHAR(200) NOT NULL,
    data_relatorio  DATE         NOT NULL,
    resumo          TEXT         NOT NULL,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em   TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_relatorios_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes (id),
    CONSTRAINT fk_relatorios_profissional FOREIGN KEY (profissional_id) REFERENCES profissionais (id)
);

CREATE INDEX idx_relatorios_paciente_data ON relatorios (paciente_id, data_relatorio);

CREATE TABLE mensagens (
    id              UUID PRIMARY KEY,
    paciente_id     UUID         NOT NULL,
    remetente       VARCHAR(20)  NOT NULL,
    texto           TEXT         NOT NULL,
    enviada_em      TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_mensagens_paciente FOREIGN KEY (paciente_id) REFERENCES pacientes (id),
    CONSTRAINT ck_mensagens_remetente CHECK (remetente IN ('PACIENTE', 'CLINICA'))
);

CREATE INDEX idx_mensagens_paciente_enviada ON mensagens (paciente_id, enviada_em);

CREATE TABLE clinica (
    id              UUID PRIMARY KEY,
    nome            VARCHAR(150) NOT NULL,
    endereco        VARCHAR(255) NOT NULL,
    horario_funcionamento VARCHAR(150) NOT NULL,
    telefone        VARCHAR(20)  NOT NULL,
    email           VARCHAR(255) NOT NULL,
    duracao_padrao_minutos INTEGER NOT NULL DEFAULT 30,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em   TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT ck_clinica_duracao_padrao CHECK (duracao_padrao_minutos > 0)
);
