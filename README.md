# ÉguaVagas 💜

> Égua, vaga nova! Rastreador de vagas de emprego de **qualquer área e nível** (do estágio ao sênior) que busca vagas toda manhã, avisa só das que combinam com você e organiza suas candidaturas num quadro Kanban.

[![CI](https://github.com/Ryankksd/eguavagas/actions/workflows/ci.yml/badge.svg)](https://github.com/Ryankksd/eguavagas/actions/workflows/ci.yml)
**[⬇️ Baixar a última versão (.zip)](https://github.com/Ryankksd/eguavagas/releases/latest)**

Projeto de portfólio feito com **Next.js 16 (App Router)**, **TypeScript**, **PostgreSQL + Drizzle**, **Tailwind**. É um site responsivo: funciona no computador, no tablet e no celular, direto no navegador, sem instalar nada. Multiusuário e em português.

| Computador | Celular |
| --- | --- |
| ![Painel no computador](docs/screenshots/painel-desktop.png) | ![Vagas no celular](docs/screenshots/vagas-celular.png) |
| ![Quadro de candidaturas](docs/screenshots/quadro-desktop.png) | ![Quadro no celular](docs/screenshots/quadro-celular.png) |
| ![Vagas no tema escuro](docs/screenshots/vagas-desktop-escuro.png) | ![Painel escuro no celular](docs/screenshots/painel-celular-escuro.png) |

<details>
<summary>Página inicial</summary>

![Landing page](docs/screenshots/landing-desktop.png)

</details>

---

## ✨ Funcionalidades

- **Busca automática diária** (≈7h de Brasília) em 4 fontes, só com APIs públicas e oficiais (nada de scraping):
  - **Gupy**, o maior portal de vagas do Brasil;
  - **13 repositórios de vagas** das comunidades tech no **GitHub** (front-end, back-end, Java, PHP, dados, mobile, QA, UX…);
  - **Sites das empresas**: páginas de carreira de VTEX, Stone, C6 Bank, Inter, XP, BTG, EBANX, QuintoAndar, Wellhub, CI&T e outras, via APIs públicas do **Greenhouse** e do **Lever**;
  - **Adzuna** (opcional, chave grátis), que junta vagas de vários sites de emprego.
- **Filtros por pessoa**: palavras-chave, palavras a excluir, nível (estágio, trainee, júnior, pleno, sênior, especialista/gestão; nenhum marcado = todos), modalidade, cidades aceitas para presencial/híbrido (remoto passa sempre) e fontes.
- Ao salvar os filtros, **já mostra as vagas dos últimos 7 dias** que combinam.
- **Notificações**: push no navegador (Web Push, no computador ou no celular), **e-mail diário** com o resumo (desligável) e aba **"Novas"**.
- **Lista de vagas** com selo "Nova", fonte, empresa, modalidade, nível e data, e as ações *Abrir*, *Salvar*, *Já me candidatei* e *Descartar*. Tem filtros rápidos.
- **Quadro Kanban**: Salvas → Candidatei → Entrevista → Teste técnico → Aprovado → Não rolou.
  - No computador você **arrasta e solta** os cards.
  - No celular há abas por etapa e um seletor para mudar de etapa.
- **Detalhe da candidatura**: salário, contato do recrutador, próxima etapa com data, anotações e **linha do tempo**. Dá para criar candidaturas manuais e **exportar CSV**.
- **Painel**: vagas novas hoje, total de candidaturas, entrevistas, **taxa de resposta**, funil, próximos compromissos e horário da última busca.
- **Responsivo**: o mesmo site se ajusta a qualquer tela e mostra uma página amigável quando a internet cai.
- **Tema claro e escuro**, com cadastro e login por e-mail/senha.

## 🧰 Tecnologias

| Área | Escolha |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Components, Server Actions, Cache Components, `proxy.ts`) |
| Linguagem | TypeScript (estrito) |
| Estilo | Tailwind CSS v4 + next-themes |
| Banco | PostgreSQL ([Neon](https://neon.tech) em produção) / PGlite (local, sem instalar nada) |
| ORM | Drizzle ORM + migrações versionadas (drizzle-kit) |
| Validação | Zod |
| Auth | Senha com bcrypt + sessão no banco com cookie httpOnly |
| Notificações | Web Push (VAPID) + [Resend](https://resend.com) |
| Agendamento | Vercel Cron (ou GitHub Actions) |
| Testes | Vitest (unitários) + Playwright (E2E, computador e celular) |
| CI | GitHub Actions (lint, tipos, testes, build, E2E) |

## 🏗️ Arquitetura

```mermaid
flowchart LR
    subgraph Agendador
        C[Vercel Cron<br/>ou GitHub Actions<br/>10:00 UTC = 7h BRT]
    end

    subgraph App["Next.js (Vercel)"]
        R["/api/cron/diario<br/>(Bearer CRON_SECRET)"]
        S[Fontes<br/>gupy.ts · github.ts · remotive.ts]
        M[Filtro<br/>matching.ts]
        N[Notificações<br/>e-mail + push]
        UI[Páginas + Server Actions]
    end

    C -->|GET| R --> S
    S -->|vagas normalizadas| DB[(PostgreSQL)]
    R --> M -->|combinações| DB
    R --> N
    N -->|Resend| E[📧 E-mail]
    N -->|Web Push| P[📱 Celular]
    U[👤 Pessoa] --> UI <--> DB
    S -. APIs públicas .-> G[Gupy / GitHub Issues]
```

**Fluxo da busca diária** (`src/lib/daily-search.ts`):

1. Registra o início da execução em `cron_runs`.
2. Busca as fontes **em paralelo**. Se uma falhar, as outras continuam e o erro fica no log.
3. Salva as vagas **sem duplicar**: índice único em `(source, external_id)` + `ON CONFLICT DO NOTHING`.
4. Compara **só as vagas novas** com os filtros de cada pessoa.
5. Envia e-mail e push para quem tem vaga nova, depois registra as contagens e os erros por fonte.

**Organização das pastas:**

```
src/
  app/
    (auth)/          entrar, cadastro
    (app)/           painel, vagas, candidaturas, filtros, configuracoes (área logada)
    api/cron/diario  rota da busca diária
  lib/
    sources/         uma fonte por arquivo + normalizador + fixtures reais
    matching.ts      regra de "essa vaga combina com esses filtros?" (função pura)
    notifications/   template do e-mail, envio, push
    data/            consultas ao banco (sempre filtradas pelo usuário)
    auth/            senha, sessão, actions de login/cadastro
  db/                schema, conexão, migração, seed
  config/site.ts     nome e textos do site (trocar o nome = mudar só aqui)
e2e/                 testes Playwright
drizzle/             migrações SQL versionadas
```

## 🚀 Rodando localmente

Pré-requisito: **Node.js 22+**. Não precisa instalar Postgres, porque o projeto usa o **PGlite**, um Postgres que roda dentro do Node e salva os dados na pasta `.pglite/`.

```bash
git clone https://github.com/Ryankksd/eguavagas.git
cd eguavagas
npm install
cp .env.example .env      # no Windows: copy .env.example .env
npm run db:migrate        # cria as tabelas
npm run db:seed           # dados de exemplo
npm run dev
```

Depois abra http://localhost:3000 e entre com a conta de demonstração **`demo@eguavagas.dev` / `demo1234`**.

Para fazer uma busca real de vagas, clique em **"Buscar agora"** no painel ou rode:

```bash
curl http://localhost:3000/api/cron/diario   # em dev, sem CRON_SECRET, não pede senha
```

<details>
<summary>Prefere um Postgres "de verdade"? Use Docker</summary>

```bash
docker compose up -d
# no .env:
DATABASE_URL=postgres://eguavaga:eguavaga@localhost:5432/eguavaga
npm run db:migrate && npm run db:seed
```

</details>

**Scripts úteis:**

| Comando | O que faz |
| --- | --- |
| `npm run dev` | servidor de desenvolvimento |
| `npm run db:generate` | cria uma nova migração depois de mudar `src/db/schema.ts` |
| `npm run db:migrate` | aplica as migrações |
| `npm run db:seed` | insere os dados de exemplo (pode rodar de novo) |
| `npm run db:studio` | abre o Drizzle Studio para ver o banco |
| `npm run icons` | gera os ícones PNG do site |

## 🧪 Testes

```bash
npm test                  # unitários (Vitest)
npm run build             # o E2E usa o site compilado
npx playwright install chromium   # só na primeira vez
npm run test:e2e          # E2E (Playwright), em tela de computador e de celular
npm run lint && npm run typecheck
```

- **Unitários** (`src/**/*.test.ts`) cobrem:
  - os normalizadores de cada fonte, usando **respostas reais** das APIs salvas em `__fixtures__`;
  - a regra de combinação de filtros e a detecção de nível e modalidade;
  - o e-mail diário, incluindo o escape de HTML;
  - CSV (com proteção contra injeção de fórmula), estatísticas, datas no fuso de Brasília e o redirecionamento seguro pós-login.
- **E2E** (`e2e/`): cadastro → filtros → vagas → "Já me candidatei" → mover etapa no quadro → linha do tempo, além de candidatura manual + CSV.
  - Rodam em **Desktop Chrome** e **Pixel 7**.
  - Usam um banco separado (`.pglite-e2e`).
- O **CI** roda tudo isso a cada push, usando um Postgres real.

## ☁️ Deploy (Vercel + Neon + Resend + VAPID)

Tudo tem plano gratuito. Passo a passo:

### 1. Banco: Neon

1. Crie uma conta em [neon.tech](https://neon.tech) (dá para entrar com o GitHub).
2. Crie um projeto (região **São Paulo**, `aws-sa-east-1`, se aparecer).
3. Em **Connect**, copie a *connection string* **com pooling** (tem `-pooler` no endereço). Ela é o seu `DATABASE_URL`.

### 2. Site: Vercel

1. Suba o código para o GitHub.
2. Em [vercel.com](https://vercel.com), crie a conta com o GitHub, clique em **Add New → Project** e importe o repositório.
3. Em **Environment Variables**, adicione:
   - `DATABASE_URL`: a do Neon.
   - `CRON_SECRET`: gere com `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - `NEXT_PUBLIC_APP_URL`: `https://seu-projeto.vercel.app`. Pode ajustar depois do primeiro deploy.
4. Clique em **Deploy**.
   - O script `vercel-build` **aplica as migrações sozinho** antes do build.
   - O `vercel.json` já agenda a busca diária às 10:00 UTC (7h em Brasília).
   - A Vercel envia o `CRON_SECRET` automaticamente.

> Quer dados de exemplo em produção? Rode localmente com o `DATABASE_URL` do Neon no `.env`: `npm run db:seed`.

### 3. E-mail: Resend (opcional)

1. Crie a conta em [resend.com](https://resend.com) e gere uma chave em **API Keys**.
2. Na Vercel, adicione:
   - `RESEND_API_KEY`
   - `EMAIL_FROM="ÉguaVagas <onboarding@resend.dev>"`
3. Sem domínio próprio, o remetente de teste só entrega para o e-mail da sua conta Resend. Para mandar para outras pessoas, verifique um domínio em **Domains**.

### 4. Mais vagas: Adzuna (opcional)

1. Crie a conta grátis em [developer.adzuna.com](https://developer.adzuna.com) (menu **Register**).
2. Copie o **Application ID** e a **Application Key** do painel.
3. Na Vercel, adicione `ADZUNA_APP_ID` e `ADZUNA_APP_KEY` e faça **Redeploy**. A fonte "Adzuna" se liga sozinha nos filtros.

### 5. Push: chaves VAPID (opcional)

```bash
npx web-push generate-vapid-keys
```

Adicione na Vercel:

- `NEXT_PUBLIC_VAPID_PUBLIC_KEY`: a **Public Key**.
- `VAPID_PRIVATE_KEY`: a **Private Key**.
- `VAPID_SUBJECT`: `mailto:seu@email.com`.

Faça **Redeploy**. Depois abra o site, vá em **Ajustes** e ative as notificações. Funciona no Chrome, Edge e Firefox, no computador e no Android.

### Alternativa: agendar pelo GitHub Actions

O workflow `.github/workflows/busca-diaria.yml` chama a rota de busca. Para usá-lo, crie no repositório (**Settings → Secrets and variables → Actions**):

- os secrets `APP_URL` e `CRON_SECRET`;
- a variável `CRON_VIA_GITHUB=true`.

## 🧠 Decisões técnicas

- **Nível detectado pelo título.** Quando a fonte não informa o nível, regras simples (`src/lib/sources/detect.ts`) leem o título, do mais alto para o mais baixo: "Analista Júnior/Pleno" conta como pleno. Sem pista nenhuma, a vaga fica como "Não informado".
- **Busca na Gupy com termos amplos.** A API exige um termo de busca, então além das palavras dos usuários o site sempre busca termos gerais (níveis e cargos comuns como analista, assistente, vendedor), para cobrir qualquer área.
- **Só APIs públicas.** A Gupy tem um endpoint público de busca (`portal.gupy.io/api/job-search/jobs`) e os repositórios de vagas usam a API de Issues do GitHub, com as **labels** (Júnior, Estágio, Remoto…) servindo de dados estruturados. Nada de scraping de LinkedIn ou Indeed, que viola os termos de uso.
- **Por que não tem LinkedIn?** O LinkedIn não tem API pública de vagas e proíbe scraping nos termos de uso. Em vez disso, o site usa as APIs que as próprias empresas publicam para divulgar vagas (Greenhouse e Lever) e um agregador com API oficial (Adzuna).
- **Sites das empresas com filtro de país e de data.** As páginas de carreira listam vagas do mundo todo e vagas abertas há anos; o site só guarda as do Brasil e publicadas nos últimos 30 dias.
- **Adzuna com atribuição.** Os termos permitem o uso para busca pessoal de emprego desde que cada vaga mostre "Adzuna" com link para o site deles, e o card da vaga faz isso.
- **Remotive vem desligada.** Os termos deles proíbem mostrar as vagas atrás de cadastro, e o site exige login. O código existe e está testado, mas só liga com `REMOTIVE_ENABLED=true`.
- **Cada fonte é um "adaptador"** com a mesma interface: `fetch` retorna `NormalizedJob[]`. Para adicionar uma fonte, basta criar um arquivo novo. O normalizador é uma **função pura** testada com respostas reais salvas, então os testes não dependem de internet.
- **Uma fonte quebrada não derruba a busca.** A busca usa `Promise.allSettled`, e o erro de cada fonte vai para o log da execução (`cron_runs.errors`).
- **Sem duplicatas pelo banco, não pelo código.** O índice único `(source, external_id)` com `ON CONFLICT DO NOTHING` torna a busca *idempotente*: rodar duas vezes não duplica nada.
- **Sessão no banco em vez de JWT.**
  - O cookie guarda um token aleatório e o banco guarda só o **hash SHA-256** dele. Assim, se o banco vazar, as sessões não podem ser usadas.
  - Sair da conta invalida a sessão de verdade.
  - O cookie é `httpOnly`, para que JavaScript não leia, e `sameSite=lax`.
  - O login responde no mesmo tempo com ou sem e-mail cadastrado (*hash dummy*), para não revelar quais e-mails existem.
- **Proteção em duas camadas.**
  - O `proxy.ts` (o antigo middleware) só faz a checagem **otimista** do cookie e redireciona rápido.
  - A checagem real (`requireUser`) acontece no servidor, perto dos dados, e toda consulta filtra por `userId`.
- **Server Actions + Zod** no lugar de uma API REST para os formulários: menos código e validação no servidor. Os formulários funcionam até sem JavaScript.
- **PGlite no desenvolvimento.** Quem clona o projeto roda com `npm install` e nada mais. Em produção é o mesmo SQL num Postgres de verdade (Neon). A conexão é criada só no primeiro uso, para não abrir o banco durante o build.
- **Matching rodando no Node, não em SQL.** A regra ignora acentos, compara palavras inteiras ("TI" não casa com "atividades") e trata cidades. Fica mais legível e 100% testável como função pura. O volume, de centenas de vagas por dia, é pequeno.
- **Horário de Brasília explícito.** Datas são salvas em UTC e exibidas com `America/Sao_Paulo`. O cron roda às 10:00 UTC.
- **Kanban com `useOptimistic`.** O card muda na hora e o servidor confirma em seguida. No celular não há drag-and-drop, que é ruim no touch, e sim abas e um seletor.
- **Nome centralizado.** O nome "ÉguaVagas" e os textos de marca ficam só em `src/config/site.ts`.

## 📄 Licença

MIT
