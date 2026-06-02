# Marie Claire Doceria

Sistema web full-stack para uma doceria, com vitrine publica em Next.js e API administrativa em Node.js + Express.

## Estrutura

```text
MarieClaire-Doceria/
  Docs/
    casosdeuso.puml
    casosdeuso.pdf
  front-end/
    app/
    public/
    lib/
  back-end/
    src/
    prisma/
    tests/
  docker-compose.yml
```

## Stack

- Frontend: Next.js 16, React 19, TypeScript e CSS Modules.
- Backend: Node.js, Express, TypeScript, Zod, JWT e bcryptjs.
- Banco de dados: PostgreSQL com Prisma ORM.
- Testes do backend: Vitest e Supertest.

## Backend

A API fica em `back-end/` e expoe rotas versionadas em `/api/v1`.

Rotas publicas iniciais:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/products`
- `GET /api/v1/products/:id`
- `GET /api/v1/categories`
- `GET /api/v1/reviews`

Rotas administrativas protegidas por JWT e perfil `ADMIN`:

- `POST /api/v1/admin/products`
- `PATCH /api/v1/admin/products/:id`
- `DELETE /api/v1/admin/products/:id`
- `GET/POST/PATCH/DELETE /api/v1/admin/ingredients`
- `GET/POST /api/v1/admin/sales`
- `GET /api/v1/admin/dashboard/summary`

## Como rodar

### Banco

```bash
docker compose up -d
```

### Backend

```bash
cd back-end
npm install
copy .env.example .env
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run dev
```

Usuario admin criado pelo seed:

- Email: `admin@marieclaire.local`
- Senha: `Admin@12345`

### Frontend

```bash
cd front-end
npm install
copy .env.example .env.local
npm run dev
```

O frontend usa `NEXT_PUBLIC_API_URL`, com valor padrao esperado:

```text
http://localhost:3333/api/v1
```

## Testes

```bash
cd back-end
npm test
```

Os testes cobrem duplicidade de cadastro, senha invalida no login, filtro de produtos ativos, bloqueio de rotas admin sem token e calculo de totais de venda.
