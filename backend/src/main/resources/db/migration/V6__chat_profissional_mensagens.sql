-- V6: vincula mensagens ao profissional para permitir chat paciente-dentista.

ALTER TABLE mensagens
    ADD COLUMN profissional_id UUID;

ALTER TABLE mensagens
    ADD CONSTRAINT fk_mensagens_profissional
        FOREIGN KEY (profissional_id) REFERENCES profissionais (id);

CREATE INDEX idx_mensagens_profissional ON mensagens (profissional_id);
CREATE INDEX idx_mensagens_paciente_profissional ON mensagens (paciente_id, profissional_id);
