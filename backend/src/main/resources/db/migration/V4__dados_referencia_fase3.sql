-- V4: dados de referência da Fase 3 (clínica, procedimentos e profissionais)
-- Dados 100% fictícios, alinhados a prototipo/index.html.
-- Dados dependentes do usuário demo (paciente Lucas, consultas, mensagens, relatório e bloqueios
-- com datas relativas) são criados pelo SeedDemoService no momento em que o usuário é criado.

ALTER TABLE profissionais ADD COLUMN abordagem TEXT;

CREATE TABLE bloqueios_agenda (
    id              UUID PRIMARY KEY,
    profissional_id UUID,
    data            DATE         NOT NULL,
    motivo          VARCHAR(150) NOT NULL,
    criado_em       TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_bloqueios_agenda_profissional FOREIGN KEY (profissional_id) REFERENCES profissionais (id)
);

CREATE INDEX idx_bloqueios_agenda_data ON bloqueios_agenda (data);

UPDATE clinica
SET nome = 'Melo Odontologia',
    endereco = 'Av. Beira Mar, 1240 — Sala 204 • Aracaju/SE',
    horario_funcionamento = 'Seg a Sex: 08h às 18h • Sáb: 08h às 12h',
    telefone = '(79) 99880-2841',
    email = 'dr.melo@meloodontologia.com.br',
    duracao_padrao_minutos = 30,
    atualizado_em = NOW()
WHERE id = '11111111-1111-1111-1111-111111111111';

DELETE FROM procedimentos;

INSERT INTO procedimentos (id, titulo, duracao_minutos, selo, descricao, dica_cuidado, ativo, criado_em, atualizado_em)
VALUES
    ('22222222-1111-1111-1111-111111111111', 'Avaliação & Check-up Preventivo', 30, 'Primeiro Passo',
     'Avaliação completa da saúde bucal, gengivas e dentes para definir o melhor cuidado.',
     'Sem dor. Conversa inicial, exame clínico e plano de cuidado transparente.', TRUE, NOW(), NOW()),
    ('22222222-2222-2222-2222-222222222222', 'Limpeza & Profilaxia', 45, 'Prevenção',
     'Profilaxia profissional, remoção de placa e orientação diária de higiene bucal.',
     'Remoção suave de tártaro e polimento para sensação de frescor.', TRUE, NOW(), NOW()),
    ('22222222-3333-3333-3333-333333333333', 'Ortodontia & Manutenção', 30, 'Aparelho',
     'Avaliação ortodôntica ou manutenção periódica de aparelho fixo/alinhadores.',
     'Acompanhamento gradual e ajustes leves conforme evolução.', TRUE, NOW(), NOW()),
    ('22222222-4444-4444-4444-444444444444', 'Restauração Estética / Clareamento', 45, 'Sorriso',
     'Recuperação estética de dentes ou clareamento com acompanhamento profissional.',
     'Materiais com cor natural e proteção da sensibilidade dental.', TRUE, NOW(), NOW()),
    ('22222222-5555-5555-5555-555555555555', 'Urgência / Dor ou Desconforto', 30, 'Atendimento Prioritário',
     'Encaixe prioritário para aliviar dor aguda, sensibilidade intensa ou imprevistos.',
     'Foco imediato em alívio de dor, fratura ou restauração solta.', TRUE, NOW(), NOW());

DELETE FROM profissionais;

INSERT INTO profissionais (id, usuario_id, nome, nome_exibicao, cro, especialidade, abordagem, criado_em, atualizado_em)
VALUES
    ('33333333-1111-1111-1111-111111111111', NULL, 'Rafael de Melo', 'Dr. Melo', 'CRO-SE 2841',
     'Cirurgião-Dentista • Clínica Geral e Endodontia',
     'Atendimento calmo, explicação clara em cada etapa e respeito ao ritmo do paciente.', NOW(), NOW()),
    ('33333333-2222-2222-2222-222222222222', NULL, 'Camila de Melo', 'Dra. Camila Melo', 'CRO-SE 3190',
     'Cirurgiã-Dentista • Ortodontia e Estética',
     'Cuidado minucioso focado em conforto, estética natural e saúde gengival.', NOW(), NOW());
