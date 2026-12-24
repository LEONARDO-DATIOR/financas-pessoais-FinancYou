# financyou

Controle financeiro pessoal com Next.js App Router, JavaScript e PostgreSQL.

## Estrutura

- `apps/frontend`: aplicação Next.js, páginas, componentes e adaptadores HTTP das rotas `/api`.
- `packages/backend`: serviços de aplicação, repositório PostgreSQL e migrations. A lógica é chamada pelas Route Handlers do Next.js; ainda não é um servidor independente.
- `packages/domain`: definições de entidades compartilhadas pelo frontend e backend.
- `packages/api-contract/openapi.yaml`: contrato OpenAPI da API REST.

O workspace mantém o frontend e a API no mesmo processo Next.js. As Route Handlers e a validação HTTP continuam acopladas ao Next.js; extraí-las para um servidor independente será uma etapa futura.

## Executar localmente

1. Instale Node.js 20.9+ e Docker Compose.
2. Copie `.env.example` para `.env` na raiz (Docker Compose) e para `apps/frontend/.env.local` (Next.js).
3. Inicie o PostgreSQL: `docker compose up -d`. Se a porta 5432 estiver ocupada, altere `POSTGRES_PORT` e ajuste a porta em `DATABASE_URL`.
4. Instale as dependências do workspace: `npm install`.
5. Inicie a aplicação pela raiz: `npm run dev`, depois acesse `http://localhost:3000`.

O Compose cria o banco e aplica `packages/backend/migrations/001_initial_schema.sql` na primeira inicialização do volume.

## Páginas

Cada entidade tem listagem, novo cadastro e edição:

- `/tipo`
- `/categoria`
- `/fonte-renda`
- `/renda`
- `/forma-pagamento`
- `/gasto-previsto`
- `/gasto`

A exclusão é feita pela ação na listagem. A API REST oferece `GET` e `POST` em `/api/{entidade}` e `GET`, `PUT` e `DELETE` em `/api/{entidade}/{id}`. O contrato está descrito em `packages/api-contract/openapi.yaml`.

## Testes

Os testes em `test/integration` fazem requisições HTTP reais às rotas da API e verificam se retornam HTTP 200. Antes de executá-los, inicie o PostgreSQL e a aplicação (`docker compose up -d` e `npm run dev`). Por padrão, os testes acessam `http://localhost:3000`; defina `TEST_BASE_URL` para usar outra URL.
