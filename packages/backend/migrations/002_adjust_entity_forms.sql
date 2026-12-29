-- Up Migration
ALTER TABLE fonte_renda ADD COLUMN tempo TEXT;
ALTER TABLE fonte_renda ALTER COLUMN valor_medio DROP NOT NULL;
ALTER TABLE gasto_previsto ALTER COLUMN motivo DROP NOT NULL;
ALTER TABLE gasto_previsto ALTER COLUMN tipo_id DROP NOT NULL;
ALTER TABLE gasto ALTER COLUMN motivo DROP NOT NULL;
ALTER TABLE gasto_previsto
  ADD CONSTRAINT gasto_previsto_dia_cobranca_mes_range_check
  CHECK (dia_cobranca_mes BETWEEN 1 AND 31) NOT VALID;

INSERT INTO tipo (nome)
SELECT seed_type.nome
FROM (
  VALUES
    ('Alimentação'),
    ('Estudo'),
    ('Saúde'),
    ('Trabalho'),
    ('Casa'),
    ('Família'),
    ('Roupas/Visual'),
    ('Lazer'),
    ('Transporte/veículo'),
    ('Planos')
) AS seed_type(nome)
WHERE NOT EXISTS (
  SELECT 1
  FROM tipo
  WHERE tipo.nome = seed_type.nome
);

-- Down Migration
ALTER TABLE gasto_previsto
  DROP CONSTRAINT gasto_previsto_dia_cobranca_mes_range_check;
ALTER TABLE gasto_previsto ALTER COLUMN motivo SET NOT NULL;
ALTER TABLE gasto_previsto ALTER COLUMN tipo_id SET NOT NULL;
ALTER TABLE gasto ALTER COLUMN motivo SET NOT NULL;
ALTER TABLE fonte_renda ALTER COLUMN valor_medio SET NOT NULL;
ALTER TABLE fonte_renda DROP COLUMN tempo;
