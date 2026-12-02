# Travel Planner

Uma plataforma para transformar planos em viagens: destinos, roteiro, reservas e despesas em um único espaço. Interface em português brasileiro, responsiva e com demonstração interativa independente do banco.

## Stack

- **Web:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router e Recharts.
- **API:** Node.js 22, Express 5, Prisma 7, Zod 4, JWT e bcrypt.
- **Dados:** PostgreSQL; compatível com Supabase e conexão por pool.
- **Qualidade:** ESLint, Prettier, Vitest, Testing Library, Supertest e GitHub Actions.
- **Deploy:** Vercel, com frontend e API no mesmo domínio.

## Começar localmente

Requisitos: Node.js 22.12+ (recomendado: última versão 22 LTS), npm 10+ e PostgreSQL 16+. Docker é opcional.

```bash
npm ci
cp .env.example .env
```

No PowerShell, use `Copy-Item .env.example .env`. Gere uma chave e copie o resultado para `JWT_SECRET` no `.env`:

```bash
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Para banco e caixa de e-mail locais:

```bash
docker compose up -d
npm run db:generate
npm run db:deploy
npm run dev
```

- Aplicação: http://localhost:5173
- API: http://localhost:3001/api
- Swagger: http://localhost:3001/api/docs/
- Caixa de e-mail de desenvolvimento: http://localhost:8025

Sem Docker, informe as URLs de um PostgreSQL próprio e as credenciais SMTP no `.env`. `npm run db:deploy` aplica as migrações versionadas; não use `db push` como processo de produção.

### Explorar sem configurar serviços

```bash
npm ci
npm start
```

Abra a aplicação e selecione **Explorar demonstração**. A indisponibilidade da API é informada, mas não impede a demonstração. As viagens fictícias e alterações são armazenadas apenas no `localStorage`, sob `travel-planner:demo:v1`. A conta de demonstração não envia e-mails nem representa uma sessão autenticada. Sair da demonstração limpa o estado da conta, preservando somente os exemplos locais. Remova essa chave do navegador para restaurar os exemplos iniciais.

## Funcionalidades

| Área        | Implementação                                                                    |
| ----------- | -------------------------------------------------------------------------------- |
| Conta       | Cadastro, login, logout com revogação, perfil e recuperação de senha por SMTP    |
| Dashboard   | Próximas viagens, contagem regressiva, gráficos, orçamento e reservas próximas   |
| Viagens     | CRUD, datas, orçamento, moeda, múltiplos destinos, capa e observações            |
| Roteiro     | Calendário por semana, seleção de data, linha do tempo e CRUD de atividades      |
| Finanças    | Despesas por categoria, total realizado, previsão, saldo e gráficos              |
| Reservas    | CRUD de hospedagem, voo, trem e ônibus; horários, valores e observações          |
| Experiência | Busca, filtros, ordenação, estados vazios, carregamento, erros e navegação móvel |

**Valores:** a API recebe e devolve inteiros em centavos. `10050` equivale a R$ 100,50 quando a moeda é BRL. Reservas e atividades são previsões; pagamentos devem ser registrados como despesas. A aplicação não soma moedas diferentes nem faz câmbio. Reservas são registros organizacionais: não compram bilhetes nem confirmam reservas com fornecedores.

## Problemas ao iniciar no Windows

Execute os comandos na raiz `travel-planner`, pelo PowerShell ou Prompt de Comando.

Se aparecer `Cannot find module @rollup/rollup-win32-x64-msvc`, reinstale as dependências no próprio Windows, preservando o lockfile:

```powershell
npm ci --include=optional
npm start
```

Não compartilhe a mesma instalação de `node_modules` entre Node do WSL/Linux e Node do Windows. Bibliotecas como Rollup, esbuild e Tailwind usam binários específicos de cada sistema. Ao trocar de ambiente, execute `npm ci` novamente nesse ambiente.

`npm start` inicia somente a interface em http://localhost:5173; escolha **Explorar demonstração** para usar sem banco. Mantenha o terminal aberto enquanto utiliza o site. A configuração antiga do Live Server não é utilizada pelo Vite.

O comando `npm run dev` inicia também a API e exige `.env` na raiz. Se aparecer `../../.env: not found`, siga a configuração completa acima: copie `.env.example`, configure a chave JWT e o PostgreSQL, gere o Prisma Client e aplique as migrações. Apenas criar o arquivo não provisiona o banco.

## Comandos

```bash
npm start                  # Apenas interface e acesso à demonstração
npm run dev:web            # Alias para iniciar a interface
npm run dev:api            # Apenas API (exige .env e PostgreSQL)
npm run dev                # Web e API
npm run build              # Prisma Client, frontend e bundle da API
npm run lint
npm run typecheck
npm test                   # Contratos, serviços, HTTP e frontend
npm run test:integration    # Requer banco PostgreSQL exclusivo para testes
npm run format
npm run format:check
npm run test:build         # Após build: inicia o bundle da API e confere saúde
npm run db:migrate -- --name nome_da_alteracao
npm run db:studio
```

Os testes de integração criam usuários com identificadores únicos e removem esses dados ao final. Use um banco exclusivo. Configure `DATABASE_URL` e `DIRECT_URL` para esse banco antes de aplicar migrações e executar os testes. A suíte lê o `.env` com `dotenv`; variáveis exportadas têm precedência.

```bash
# Exemplo Bash. Nunca use a URL de produção para testes.
export DATABASE_URL='postgresql://postgres:postgres@localhost:5432/travel_test'
export DIRECT_URL="$DATABASE_URL"
npm run db:deploy
npm run test:integration
```

## API

O contrato OpenAPI é gerado a partir dos schemas Zod e publicado em `/api/openapi.json`. A interface Swagger fica em `/api/docs/`.

| Método             | Rota                           | Uso                             |
| ------------------ | ------------------------------ | ------------------------------- |
| POST               | `/api/auth/register`           | Cadastro                        |
| POST               | `/api/auth/login`              | Login                           |
| POST               | `/api/auth/logout`             | Logout                          |
| GET / PATCH        | `/api/auth/me`                 | Consultar/editar nome do perfil |
| POST               | `/api/auth/forgot-password`    | Enviar link de recuperação      |
| POST               | `/api/auth/reset-password`     | Redefinir senha                 |
| GET / POST         | `/api/trips`                   | Listar/criar viagens            |
| GET / PUT / DELETE | `/api/trips/:id`               | Consultar/editar/excluir viagem |
| POST               | `/api/trips/:id/:kind`         | Criar registro                  |
| PUT / DELETE       | `/api/trips/:id/:kind/:itemId` | Editar/excluir registro         |

`:kind` aceita `activities`, `expenses` ou `reservations`. Os registros são retornados em `items` na consulta da viagem. Atualizações PUT usam o objeto completo. Datas são `YYYY-MM-DD`; horários são locais ao destino, sem conversão automática de fuso.

Todas as mutações exigem `X-Requested-With: TravelPlanner`. Use cookies para autenticação. O JWT nunca é disponibilizado no JavaScript do navegador. O Swagger usa o cookie adquirido pelo endpoint de login; preencha o cabeçalho indicado no formulário da operação.

```bash
curl -c cookies.txt http://localhost:3001/api/auth/login \
  -H 'Content-Type: application/json' \
  -H 'X-Requested-With: TravelPlanner' \
  -d '{"email":"voce@exemplo.com","password":"sua-senha-segura"}'
curl -b cookies.txt http://localhost:3001/api/trips
```

Não versione o arquivo de cookies.

## Supabase e Vercel

1. Crie um projeto Supabase e copie as URLs no painel **Connect**. Use um usuário dedicado proprietário das tabelas da aplicação.
2. `DATABASE_URL`: pooler transacional (porta 6543, com TLS). `DIRECT_URL`: conexão direta ou pooler em modo sessão (porta 5432), para migrações. Consulte o [guia oficial Supabase + Prisma](https://supabase.com/docs/guides/database/prisma).
3. Configure `APP_URL` com a origem HTTPS exata da aplicação, sem caminho, `JWT_SECRET`, `MAIL_FROM` e SMTP real. `SMTP_SECURE=true` normalmente corresponde à porta 465; `false` usa STARTTLS obrigatório em produção.
4. Aplique `npm run db:deploy` em um ambiente confiável com a `DIRECT_URL` configurada. O build não modifica o banco.
5. Importe este repositório na Vercel com a raiz do projeto apontando para a raiz do monorepo, Node.js 22 e as variáveis de ambiente. O `vercel.json` define saída em `apps/web/dist` e função `api/index.ts`.
6. Publique e confira `/api/health`, cadastro, login, logout e recebimento do e-mail. Configure `APP_URL` separado por ambiente; cada preview exige uma origem correspondente.

A API deve ser acessada pelo mesmo domínio do frontend. O Vite encaminha `/api` no desenvolvimento; a Vercel usa rewrites. Consulte a [documentação de rewrites](https://vercel.com/docs/routing/rewrites).

Não há credenciais ou recursos de nuvem incluídos. Publicação, DNS, SMTP e banco de produção precisam ser configurados pelo proprietário.

## Segurança e operação

- Hash bcrypt com custo 12 e limite de 72 bytes; mínimo de 10 caracteres.
- Cookie HttpOnly, SameSite=Lax, Secure em produção, validade de sete dias e sessão persistida/revogável.
- Proteção CSRF por cabeçalho obrigatório e validação de origem; CORS restrito.
- Helmet, JSON limitado, validação estrita Zod e erros sem stack ou dados pessoais.
- Toda leitura/escrita de viagem é filtrada pelo usuário autenticado; recursos inacessíveis retornam 404.
- Recuperação com token aleatório de 256 bits, hash SHA-256, 30 minutos, uso único transacional e revogação de sessões.
- Limites persistidos em PostgreSQL, compartilhados entre instâncias: 300 requisições/minuto e 15 operações de autenticação/15 minutos por IP. Nos testes unitários, o armazenamento é em memória.
- Migração ativa RLS sem políticas públicas e revoga acesso das roles `anon`/`authenticated` do Supabase às tabelas. O acesso ocorre somente pela API com conexão de backend proprietária das tabelas.
- Tokens, senhas e conteúdo de e-mails não são registrados em logs. Falha de SMTP gera evento genérico para monitoramento, mantendo a resposta de recuperação indistinguível por existência da conta.

Configure backups, monitoramento de falhas SMTP/HTTP e limites de conexão antes de operar publicamente. Execute periodicamente as consultas de manutenção em [docs/operations.sql](docs/operations.sql) com uma conexão administrativa. O MVP não inclui verificação de e-mail, MFA, colaboração entre usuários, anexos, pagamentos, exportação/remoção da conta nem integrações com fornecedores. Esses fluxos são próximos incrementos, não botões simulados.

## Documentação adicional

- [Arquitetura e decisões](docs/architecture.md)
- [Etapas e validação](docs/implementation.md)
- [Padrões para desenvolvimento](AGENTS.md)
- [Créditos das imagens](docs/assets.md)
