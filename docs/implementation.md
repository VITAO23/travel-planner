# Reconstrução e validação do MVP

## Análise do legado

O repositório continha uma página HTML, CSS e JavaScript globais, imagens e um formulário PHP. Não havia autenticação, modelo de banco, componentes React, API de domínio ou testes de aplicação. Após autorização explícita para reconstrução, o código da aplicação foi substituído. O histórico Git e a configuração do editor foram preservados.

## Etapas implementadas

1. **Fundação:** workspaces, TypeScript estrito, Vite, Tailwind, ESLint, Prettier, contratos Zod, schema Prisma, migração inicial e ambiente local PostgreSQL/SMTP.
2. **API:** rotas, controllers, services, repositories, schemas, configuração e middlewares; cadastro, sessão JWT revogável, perfil, recuperação, viagens e CRUD de registros.
3. **Produto:** identidade visual própria, login/cadastro, dashboard, viagens, calendário e linha do tempo, gráficos, finanças, reservas, perfil, navegação responsiva, confirmação de exclusão e estados de interface.
4. **Entrega:** Swagger a partir dos contratos, documentação, AGENTS.md, CI com PostgreSQL, configuração Vercel, build da API e smoke test do artefato compilado.

## Decisões durante a implementação

- O legado foi removido; nenhuma camada de compatibilidade PHP foi mantida.
- Dependências foram atualizadas após auditoria; Prisma 7 usa adapter PostgreSQL e configuração separada da CLI. Overrides de Effect e esbuild incorporam correções transitivas; reavaliar quando as dependências superiores atualizarem seus intervalos.
- Valores em centavos, agrupamento por moeda e separação entre previsões e pagamentos evitam totais enganosos.
- O modo demo é uma escolha explícita; falha da API nunca converte uma conta real em dados fictícios.
- O rate limit usa PostgreSQL em execução normal, mantendo limites compartilhados na Vercel.
- O ambiente DOM de testes usa Happy DOM; a inicialização de jsdom apresentou timeout recorrente no sistema de arquivos Windows/WSL.
- O build da API mantém Prisma e seu adapter como dependências externas e inclui o pacote compartilhado no bundle. Um teste de execução captura problemas de CommonJS/ESM que somente o TypeScript não detecta.

## Verificações

- 24 testes de contratos, cálculos monetários, regras de negócio, autorização, middleware HTTP e estado da demonstração.
- 9 testes de integração com PostgreSQL real: cadastro, hash, perfil, CRUD, isolamento entre usuários, cascatas, revogação de sessão, recuperação e token de uso único.
- Migração aplicada com sucesso em PostgreSQL 16 temporário; CI configurado com PostgreSQL 17.
- Auditoria npm sem vulnerabilidades conhecidas no conjunto instalado na data da implementação.
- Build de produção do frontend e da API; execução do bundle da API com Node.js.
- Testes no Chromium em 1440 px e 390 px: criação/edição de viagem, atividade, despesa, reserva, exclusão de reserva e navegação móvel sem overflow horizontal da página.
- Fluxo real no navegador: cadastro, cookie HttpOnly, persistência após recarga, alteração de perfil, logout, envio SMTP local, redefinição de senha e novo login. Nenhum token foi persistido em localStorage.

Os testes no navegador usaram ferramentas temporárias do ambiente; não fazem parte da suíte automatizada do CI. Os testes Vitest/Supertest e o smoke test do bundle estão versionados.

## Limites da validação

Não foi realizado deploy externo. As credenciais Supabase, Vercel e SMTP de produção não foram fornecidas. O envio de recuperação foi validado com um receptor SMTP local, sem comprovar entregabilidade de um provedor real. O banco temporário não valida configurações específicas de rede, certificados ou roles de um projeto Supabase do proprietário.

O ambiente de execução apresentou falha de montagem do sandbox; os comandos autorizados foram executados com revisão de permissão. Node.js e PostgreSQL para testes foram preparados temporariamente, sem alterar os serviços existentes do sistema.

## Próximos incrementos

Verificação de e-mail, paginação, MFA, exportação e exclusão de conta, colaboração, anexos privados, fusos horários e integração com fornecedores. A documentação de arquitetura detalha as fronteiras atuais; essas funcionalidades não estão simuladas na interface.

## Correção de inicialização no Windows

- `npm start` e `npm run dev:web` iniciam a interface sem exigir `.env`; a demonstração permanece acessível sem serviços externos. `npm run dev:api` inicia somente o backend.
- Restauradas as entradas de dependências nativas opcionais no lockfile para instalações em Windows, Linux e macOS, preservando as versões existentes.
- Documentado o uso de instalações separadas entre Windows e WSL e os requisitos de configuração para autenticação e persistência reais.
- Validação no Windows com Node.js 22.16.0: formatação, lint, TypeScript, 24 testes, builds do frontend/backend e smoke test do bundle aprovados. Vite iniciado em `http://localhost:5173`, com respostas HTTP 200 para HTML, JavaScript e CSS transformados. A API de desenvolvimento continua dependendo de `.env` e PostgreSQL configurados.
