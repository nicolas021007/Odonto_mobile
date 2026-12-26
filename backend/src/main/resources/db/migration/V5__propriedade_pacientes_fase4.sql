-- V5: vínculo de propriedade dos pacientes criados pelo profissional (Fase 4)
-- Permite verificar no servidor quais pacientes pertencem à agenda de cada dentista.

ALTER TABLE pacientes ADD COLUMN criado_por_profissional_id UUID;

ALTER TABLE pacientes ADD CONSTRAINT fk_pacientes_criado_por_profissional
    FOREIGN KEY (criado_por_profissional_id) REFERENCES profissionais (id);

CREATE INDEX idx_pacientes_criado_por_profissional ON pacientes (criado_por_profissional_id);
