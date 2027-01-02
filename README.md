# financyou

Controle financeiro pessoal com Next.js App Router, JavaScript e PostgreSQL.

## Estrutura

- `src/app`: aplicação Next.js, páginas, componentes e adaptadores HTTP das rotas `/api`.
- `src/components`: componentes reutilizáveis da interface.
- `packages/backend`: serviços de aplicação, repositório PostgreSQL e migrations. A lógica é chamada pelas Route Handlers do Next.js; ainda não é um servidor independente.
- `packages/domain`: definições de entidades compartilhadas pelo frontend e backend.
- `packages/api-contract/openapi.yaml`: contrato OpenAPI da API REST.

O workspace mantém o frontend e a API no mesmo processo Next.js. As Route Handlers e a validação HTTP continuam acopladas ao Next.js; extraí-las para um servidor independente será uma etapa futura.

## Executar localmente

1. Instale Node.js 22+ e Docker Compose.
2. Copie `.env.example` para `.env.development` na raiz.
3. Instale as dependências do workspace: `npm install`.
4. Inicie PostgreSQL, aplique as migrations e suba o Next.js com `npm run dev:all`. Para iniciar apenas o servidor web, use `npm run dev`.

Se a porta 5432 estiver ocupada, altere `POSTGRES_PORT` e ajuste a porta em `DATABASE_URL`. O comando `npm run migrate` carrega `.env.development`, espera até 60 segundos pelo PostgreSQL e então aplica as migrations pendentes com `node-pg-migrate`.

As migrations ficam em `packages/backend/migrations` e são registradas pelo `node-pg-migrate`.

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

Os testes em `test/integration` fazem requisições HTTP reais às rotas da API e verificam se retornam HTTP 200. `npm test` carrega `.env.development`, inicia PostgreSQL e aplica migrations, depois sobe uma instância Next isolada em porta e pasta de build próprias e aguarda as APIs responderem HTTP 200 antes de iniciar Jest. Assim, os testes não dependem de outro servidor já ativo em `localhost:3000` nem disputam os arquivos de desenvolvimento. Para executar em modo de observação, use `npm run test:watch`.
