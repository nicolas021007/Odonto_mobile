-- V2: dados iniciais (seed) coerentes para desenvolvimento
-- Sem dados pessoais reais. IDs fixos para facilitar testes locais.

INSERT INTO clinica (id, nome, endereco, horario_funcionamento, telefone, email, duracao_padrao_minutos, criado_em, atualizado_em)
VALUES (
    '11111111-1111-1111-1111-111111111111',
    'Melo Odontologia',
    'Aracaju/SE',
    'Seg a Sex, 08:00 às 18:00',
    '(79) 99999-0000',
    'contato@meloodontologia.com.br',
    30,
    NOW(),
    NOW()
);

INSERT INTO procedimentos (id, titulo, duracao_minutos, selo, descricao, dica_cuidado, ativo, criado_em, atualizado_em)
VALUES
    ('22222222-1111-1111-1111-111111111111', 'Limpeza e prevenção', 40, 'Recomendado', 'Profilaxia completa para manter sua saúde bucal em dia.', 'Evite alimentos com corante nas primeiras horas.', TRUE, NOW(), NOW()),
    ('22222222-2222-2222-2222-222222222222', 'Avaliação / primeira consulta', 30, 'Primeira vez', 'Avaliação inicial com orientação do plano de cuidado.', 'Traga exames anteriores, se tiver.', TRUE, NOW(), NOW()),
    ('22222222-3333-3333-3333-333333333333', 'Restauração', 50, 'Cuidado', 'Recuperação de dentes com cárie ou fratura.', 'Evite mastigar do lado tratado por algumas horas.', TRUE, NOW(), NOW()),
    ('22222222-4444-4444-4444-444444444444', 'Clareamento', 60, 'Estético', 'Clareamento com orientação profissional.', 'Evite café e vinho nas 48h após o procedimento.', TRUE, NOW(), NOW()),
    ('22222222-5555-5555-5555-555555555555', 'Urgência (dor de dente)', 30, 'Prioritário', 'Atendimento prioritário para dor ou desconforto.', 'Se houver inchaço ou febre, avise a equipe imediatamente.', TRUE, NOW(), NOW());
