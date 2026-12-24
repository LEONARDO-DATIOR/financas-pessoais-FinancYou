CREATE TABLE tipo (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL
);

CREATE TABLE categoria (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  importancia INTEGER NOT NULL CHECK (importancia BETWEEN 1 AND 5),
  tipo_id INTEGER NOT NULL REFERENCES tipo(id)
);

CREATE TABLE fonte_renda (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  valor_medio DOUBLE PRECISION NOT NULL
);

CREATE TABLE renda (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL,
  data DATE NOT NULL,
  valor_recebido DOUBLE PRECISION NOT NULL,
  valor_restante DOUBLE PRECISION NOT NULL,
  fonte_renda_id INTEGER NOT NULL REFERENCES fonte_renda(id)
);

CREATE TABLE forma_pagamento (
  id SERIAL PRIMARY KEY,
  nome TEXT NOT NULL
);

CREATE TABLE gasto_previsto (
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

CREATE TABLE gasto (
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
