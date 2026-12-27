-- V3: sessões de autenticação (Fase 2 enxuta)
-- O token é gerado na camada de serviço; aqui é armazenado apenas o hash SHA-256.

CREATE TABLE sessoes_usuario (
    id              UUID PRIMARY KEY,
    usuario_id      UUID         NOT NULL,
    token_hash      VARCHAR(64)  NOT NULL,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    expira_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    invalidado_em   TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_sessoes_usuario_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE UNIQUE INDEX uk_sessoes_usuario_token ON sessoes_usuario (token_hash);
CREATE INDEX idx_sessoes_usuario_usuario ON sessoes_usuario (usuario_id);
