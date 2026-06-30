# Marie Claire Doceria

> Sistema web full-stack para gerenciar um negócio de doceria, integrando controle administrativo interno com uma vitrine digital externa para finalização de pedidos pelo WhatsApp.

![Status](https://img.shields.io/badge/Status-Em%20Desenvolvimento-yellow)
![Next.js](https://img.shields.io/badge/Next.js-16+-black?logo=next.js)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-336791?logo=postgresql)

---

## Índice

- [Sobre](#sobre)
- [Funcionalidades](#funcionalidades)
- [Escopo Atual](#escopo-atual)
- [Atores do Sistema](#atores-do-sistema)
- [Arquitetura](#arquitetura)
- [Design](#design)
- [Tecnologias](#tecnologias)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Como Começar](#como-começar)
- [Rotas da API](#rotas-da-api)
- [Documentação](#documentação)
- [Contribuindo](#contribuindo)

---

## Sobre

**Marie Claire Doceria** é uma aplicação full-stack para apresentar produtos de uma doceria, facilitar encomendas e operar uma área administrativa. O cliente pode navegar pelo catálogo, pesquisar produtos, adicionar itens ao carrinho, registrar checkout autenticado e iniciar o pedido pelo WhatsApp.

O projeto também possui painel administrativo com dashboard, controle de pedidos, gerenciamento de produtos e controle de estoque de ingredientes.

---

## Funcionalidades

### Autenticação

- Cadastro de cliente.
- Login com JWT.
- Recuperação do usuário autenticado.
- Atualização de perfil.
- Sessão armazenada no navegador.

### Catálogo Público

- Listagem de produtos.
- Busca por termo via query string.
- Filtro por categoria.
- Página de detalhe do produto.
- Exibição de produtos com preço, imagem, descrição e status.

### Carrinho e Pedido pelo WhatsApp

- Adição de produtos ao carrinho.
- Carrinho armazenado localmente no navegador.
- Edição de quantidade.
- Remoção de itens.
- Cálculo de total estimado.
- Registro de checkout autenticado no back-end.
- Abertura do WhatsApp com mensagem de pedido preenchida.

### Páginas Públicas

- Home.
- Catálogo.
- Detalhe de produto.
- Carrinho.
- Login.
- Cadastro.
- Perfil.
- Contato.
- Nossa História.

### Área Administrativa

- Dashboard com métricas de pedidos, receita, lucro, produtos, clientes e estoque baixo.
- Controle de pedidos com filtro por status, confirmação, cancelamento e contato via WhatsApp.
- Gerenciamento de produtos com cadastro, edição, remoção, categoria, disponibilidade, imagem e custo unitário.
- Controle de estoque de ingredientes com quantidade disponível, mínimo, custo unitário, entradas, saídas e alerta de baixo estoque.

---

## Escopo Atual

| Status | Funcionalidade |
| ------ | -------------- |
| Funcional | Cadastro e login |
| Funcional | Perfil do cliente |
| Funcional | Catálogo com busca |
| Funcional | Detalhe de produto |
| Funcional | Carrinho local |
| Funcional | Pedido pelo WhatsApp |
| Funcional | Registro de checkout no back-end |
| Funcional | Dashboard/admin |
| Funcional | Controle de pedidos |
| Funcional | Gerenciamento de produtos |
| Funcional | Controle de estoque de ingredientes |

---

## Atores do Sistema

### Cliente

- Acessa as páginas públicas.
- Cria conta e faz login.
- Navega pelo catálogo.
- Pesquisa produtos.
- Adiciona produtos ao carrinho.
- Finaliza a encomenda pelo WhatsApp.

### Administradora

- Acessa a área administrativa.
- Consulta dashboard, métricas e alertas de estoque.
- Gerencia produtos, pedidos e ingredientes.
- Confirma, cancela e acompanha status de pedidos.

---

## Arquitetura

```text
Cliente / Browser
      |
      v
Front-end - Next.js + React
      |
      | HTTP / JSON
      v
Back-end - Node.js + Express + TypeScript
      |
      | Prisma ORM
      v
PostgreSQL
```

### Fluxo principal de pedido

```text
Catálogo -> Adicionar ao carrinho -> Carrinho -> Checkout autenticado -> WhatsApp
```

## Design

O layout e a identidade visual foram planejados no Figma.

Protótipo:

https://www.figma.com/design/0tXtxwWath1zM6sR7BZ160/Marie-Claire---Doceria---Design?node-id=0-1&t=Qq8fRH3FlZGYRYQw-1

---

## Tecnologias

### Front-end

- Next.js 16.
- React 19.
- TypeScript.
- CSS Modules.
- API Routes externas via `fetch`.

### Back-end

- Node.js.
- Express.
- TypeScript.
- Prisma ORM.
- JWT.
- bcryptjs.

### Banco de Dados

- PostgreSQL 15.
- Migrations com Prisma.
- Seed para dados iniciais.

### Testes

- Vitest.
- Supertest.

---

## Estrutura do Projeto

```text
MarieClaire-Doceria/
  Docs/
    casosdeuso.puml
    diagrama-classes-backend.puml
  back-end/
    prisma/
    src/
      modules/
        auth/
        categories/
        products/
      middlewares/
      shared/
      app.ts
      routes.ts
      server.ts
    tests/
  front-end/
    public/
    src/
      app/
      components/
      features/
      lib/
      services/
      store/
      styles/
  docker-compose.yml
  README.MD
```

## Como Começar

### Requisitos

- Node.js 18+.
- npm 9+.
- Docker e Docker Compose.
- Git.

### 1. Clonar o repositório

```bash
git clone https://github.com/demicouto/MarieClaire-Doceria.git
cd MarieClaire-Doceria
```

### 2. Subir o PostgreSQL

```bash
docker compose up -d
```

O banco sobe com:

- Host: `localhost`
- Porta: `5432`
- Usuário: `postgres`
- Senha: `postgres`
- Banco: `marieclaire`

### 3. Configurar o back-end

Crie o arquivo `back-end/.env`:

```env
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/marieclaire?schema=public"
JWT_SECRET="??"
JWT_EXPIRES_IN="7d"
FRONTEND_URL="http://localhost:3000"
PORT=3333
```

Instale dependências, rode migrations e seed:

```bash
cd back-end
npm install
npm run db:setup
npm run dev
```

Back-end:

```text
http://localhost:3333
```

Healthcheck:

```text
http://localhost:3333/health
```

### 4. Configurar o front-end

Crie o arquivo `front-end/.env.local`:

```env
NEXT_PUBLIC_API_URL="http://localhost:3333/api/v1"
NEXT_PUBLIC_WHATSAPP_NUMBER="5581997551188"
```

Instale dependências e rode o projeto:

```bash
cd front-end
npm install
npm run dev
```

Front-end:

```text
http://localhost:3000
```

### Usuário admin do seed

```text
Email: admin@marieclaire.local
Senha: Admin@12345
```

---

## Scripts Úteis

### Back-end

```bash
npm run dev
npm run build
npm run lint
npm test
npm run db:setup
npm run db:seed
npm run db:reset
```

### Front-end

```bash
npm run dev
npm run build
npm run lint
```

---

## Rotas da API

A API é montada sob o prefixo configurado pela aplicação. No uso local do front-end, o padrão esperado é:

```text
http://localhost:3333/api/v1
```

### Autenticação

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| POST | `/auth/register` | Cadastra usuário |
| POST | `/auth/login` | Realiza login |
| GET | `/auth/me` | Retorna perfil autenticado |
| PATCH | `/auth/me` | Atualiza perfil autenticado |

### Catálogo

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| GET | `/categories` | Lista categorias |
| GET | `/products` | Lista produtos com filtros |
| GET | `/products/:id` | Busca produto por id |
| GET | `/products/slug/:slug` | Busca produto por slug |
| GET | `/reviews` | Lista avaliações publicadas |

### Pedidos

| Método | Rota | Descrição |
| ------ | ---- | --------- |
| GET | `/sales/my` | Lista pedidos do usuário autenticado |

## Documentação

- Diagrama de casos de uso: `Docs/casosdeuso.puml`
- Diagrama de classes do back-end atual: `Docs/diagrama-classes-backend.puml`

O diagrama de classes considera os módulos em uso no escopo atual: autenticação, usuários, catálogo, avaliações, checkout/pedidos, dashboard administrativo, gerenciamento de produtos e controle de estoque.

---

## Contribuindo

1. Faça um fork do projeto.
2. Crie uma branch para sua alteração.
3. Commit suas mudanças.
4. Envie a branch para o repositório remoto.
5. Abra um pull request.

## Suporte

Para dúvidas, abra uma issue no repositório ou entre em contato com a equipe do projeto.
