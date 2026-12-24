-- Up Migration
CREATE TABLE IF NOT EXISTS tipo (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS categoria (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  importancia INTEGER NOT NULL CHECK (importancia BETWEEN 1 AND 5),
  tipo_id INTEGER NOT NULL REFERENCES tipo(id)
);

CREATE TABLE IF NOT EXISTS fonte_renda (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  valor_medio DOUBLE PRECISION NOT NULL
);

CREATE TABLE IF NOT EXISTS renda (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  data DATE NOT NULL,
  valor_recebido DOUBLE PRECISION NOT NULL,
  valor_restante DOUBLE PRECISION NOT NULL,
  fonte_renda_id INTEGER NOT NULL REFERENCES fonte_renda(id)
);

CREATE TABLE IF NOT EXISTS forma_pagamento (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS gasto_previsto (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  motivo TEXT NOT NULL,
  valor_total DOUBLE PRECISION NOT NULL,
  valor_pendente DOUBLE PRECISION NOT NULL,
  mensal BOOLEAN NOT NULL,
  valor_fixo BOOLEAN NOT NULL,
  parcelas_totais INTEGER NOT NULL,
  parcelas_pendentes INTEGER NOT NULL,
  valor_parcela DOUBLE PRECISION NOT NULL,
  dia_cobranca_mes INTEGER NOT NULL,
  forma_pagamento_id INTEGER NOT NULL REFERENCES forma_pagamento(id),
  tipo_id INTEGER NOT NULL REFERENCES tipo(id),
  finalizado BOOLEAN NOT NULL
);

CREATE TABLE IF NOT EXISTS gasto (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  motivo TEXT NOT NULL,
  data DATE NOT NULL,
  previsto BOOLEAN NOT NULL,
  forma_pagamento_id INTEGER NOT NULL REFERENCES forma_pagamento(id),
  categoria_id INTEGER NOT NULL REFERENCES categoria(id),
  valor DOUBLE PRECISION NOT NULL,
  gasto_previsto_id INTEGER REFERENCES gasto_previsto(id),
  renda_id INTEGER NOT NULL REFERENCES renda(id)
);

-- Down Migration
DROP TABLE IF EXISTS gasto;
DROP TABLE IF EXISTS gasto_previsto;
DROP TABLE IF EXISTS renda;
DROP TABLE IF EXISTS categoria;
DROP TABLE IF EXISTS fonte_renda;
DROP TABLE IF EXISTS forma_pagamento;
DROP TABLE IF EXISTS tipo;
