-- Up Migration
ALTER TABLE gasto_previsto ALTER COLUMN parcelas_totais DROP NOT NULL;
ALTER TABLE gasto_previsto ALTER COLUMN parcelas_pendentes DROP NOT NULL;

-- Down Migration
UPDATE gasto_previsto SET parcelas_totais = 1 WHERE parcelas_totais IS NULL;
UPDATE gasto_previsto SET parcelas_pendentes = 1 WHERE parcelas_pendentes IS NULL;
ALTER TABLE gasto_previsto ALTER COLUMN parcelas_totais SET NOT NULL;
ALTER TABLE gasto_previsto ALTER COLUMN parcelas_pendentes SET NOT NULL;
