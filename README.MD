# Marie Claire Doceria

Sistema full-stack para doceria com vitrine publica, carrinho por WhatsApp, painel administrativo, API Node/Express e PostgreSQL.

## Estrutura

```text
MarieClaire-Doceria/
  Docs/
  front-end/
  back-end/
  docker-compose.yml
```

## Stack

- Frontend: Next.js 16, React 19, TypeScript e CSS Modules.
- Backend: Node.js, Express, TypeScript, Zod, JWT e bcryptjs.
- Banco: PostgreSQL com Prisma ORM.
- Testes: Vitest e Supertest.

## Rodar Localmente

Suba o banco:

```bash
docker compose up -d
```

Backend:

```bash
cd back-end
npm install
copy .env.example .env
npm run db:setup
npm run dev
```

Frontend:

```bash
cd front-end
npm install
copy .env.example .env.local
npm run dev
```

URLs:

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:3333`
- Healthcheck: `http://localhost:3333/health`

Admin criado pelo seed:

- Email: `admin@marieclaire.local`
- Senha: `Admin@12345`

## Scripts Uteis

Backend:

```bash
npm run db:setup
npm run db:seed
npm run db:reset
npm run lint
npm test
```

Frontend:

```bash
npm run lint
npm run build
```

## Funcionalidades

- Catalogo com busca e filtro por categoria.
- Detalhe de produto em `/produto/[slug]`.
- Carrinho local em `/carrinho`.
- Finalizacao por WhatsApp.
- Login/cadastro com API.
- Perfil em `/perfil`.
- Painel admin inicial em `/admin`.
- Admin gerencia categorias, produtos, ingredientes e vendas.
- Dashboard admin com receita, lucro, vendas e produtos.

## Rotas da API

Publicas:

- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `GET /api/v1/categories`
- `GET /api/v1/products`
- `GET /api/v1/products/:id`
- `GET /api/v1/products/slug/:slug`
- `GET /api/v1/reviews`

Admin:

- `POST/PATCH/DELETE /api/v1/admin/products`
- `POST/PATCH/DELETE /api/v1/admin/categories`
- `GET/POST/PATCH/DELETE /api/v1/admin/ingredients`
- `GET/POST /api/v1/admin/sales`
- `GET /api/v1/admin/dashboard/summary`

## Conferir no DBeaver

Listar tabelas:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;
```

Contar registros:

```sql
SELECT 'User' AS tabela, COUNT(*) FROM "User"
UNION ALL SELECT 'Category', COUNT(*) FROM "Category"
UNION ALL SELECT 'Product', COUNT(*) FROM "Product"
UNION ALL SELECT 'Review', COUNT(*) FROM "Review"
UNION ALL SELECT 'Ingredient', COUNT(*) FROM "Ingredient"
UNION ALL SELECT 'Sale', COUNT(*) FROM "Sale"
UNION ALL SELECT 'SaleItem', COUNT(*) FROM "SaleItem";
```
