# Arquitetura

## Organização

```text
apps/
  web/src/
    components/       Layout, modal, cards e estados compartilhados
    features/         auth, dashboard, trips, items, finance, contexto e demo
    lib/              Cliente HTTP e catálogo de imagens
  api/src/
    config/           Ambiente, Prisma e OpenAPI
    routes/           Endpoints e middlewares de autenticação
    controllers/      Tradução HTTP, parsing e respostas
    services/         Casos de uso e invariantes
    repositories/     Persistência com escopo de propriedade
    middlewares/      Autenticação, CSRF, limites e erros
    schemas/          Parâmetros de rota
    tests/            Unidade, HTTP e integração
packages/shared/src/  Contratos Zod, tipos e cálculos puros
prisma/               Modelo, migrações e configuração de PostgreSQL
api/index.ts          Entrada serverless para Vercel
```

## Fluxo

```mermaid
flowchart LR
  Web[React / React Router] -->|Cookie HttpOnly + X-Requested-With| API[Express]
  API --> Middleware[CSRF / limites / sessão]
  Middleware --> Controller[Controller / Zod]
  Controller --> Service[Service / regras]
  Service --> Repository[Repository / Prisma]
  Repository --> DB[(PostgreSQL)]
  Service --> SMTP[SMTP]
```

## Decisões

1. **Monorepo npm workspaces.** Compartilha tipos e validações sem manter dois contratos divergentes. Aplicações têm scripts independentes; a raiz coordena desenvolvimento e verificação.
2. **Prisma 7 com adapter PostgreSQL.** A conexão de runtime usa pool com até cinco conexões por instância. A CLI usa `DIRECT_URL` em `prisma.config.ts`. Gere o client durante build; migrações são uma etapa explícita de release.
3. **Sessão híbrida JWT + registro persistido.** O JWT assinado contém somente subject e identificador da sessão. Uma consulta valida existência e expiração, permitindo logout imediato e encerramento de todas as sessões após recuperação. O token fica em cookie, nunca em localStorage.
4. **Autorização no servidor.** O `userId` vem da sessão, não do corpo ou URL enviados pelo cliente. Uma viagem é localizada por `{id, userId}`; a API não revela se um recurso de outra conta existe. Itens são vinculados ao id da viagem e ao tipo esperado.
5. **Valores em centavos.** Inteiros de até 2 bilhões de centavos (limite abaixo do Int PostgreSQL). A entrada decimal é convertida por separação de dígitos. Cada viagem tem uma moeda; a troca é bloqueada após adicionar registros. O dashboard separa moedas, sem conversão implícita.
6. **Datas civis.** Datas ISO de calendário como strings de dez caracteres e horários `HH:mm`. Não há conversão de fuso; o horário de uma atividade representa a hora local no destino. Instantes técnicos (sessões, criação, expiração) usam DateTime.
7. **Destinos relacionais ordenados.** `Destination.position` preserva o percurso. Exclusão de viagem remove destinos e itens em cascata.
8. **Registros unificados.** `TripItem` representa atividade, despesa ou reserva, discriminado por `kind`. Endpoints de cada tipo compartilham infraestrutura CRUD; serviço impõe período e tipo de reserva. Essa escolha evita três implementações idênticas no MVP. Especializações futuras podem migrar para entidades distintas.
9. **Previsões versus realizados.** Atividades e reservas entram na previsão; apenas despesas afetam saldo realizado. A mesma passagem registrada como reserva e como despesa não é contada duas vezes no total pago. Cabe ao usuário evitar duplicação entre as próprias previsões.
10. **Estado do frontend.** Context API centraliza sessão e viagens. Mutações aguardam a API e recarregam a lista. Formulários exibem erros e bloqueiam envio duplicado. Para escala futura, adicionar paginação e cache por consulta antes de aumentar o volume de viagens por conta.
11. **Demo explícita.** Não é fallback automático da API e nunca autentica usuários reais. Somente exemplos e suas alterações ficam no navegador. O estado autenticado depende da resposta do servidor.
12. **Rate limiting compartilhado.** Upsert atômico em PostgreSQL evita o problema de contadores isolados por função serverless. O acesso ao banco é necessário para requisições de aplicação; `/api/health` é liveness, não readiness.
13. **RLS como proteção adicional.** Tabelas sem políticas públicas; conta de backend proprietária acessa via conexão PostgreSQL. Não há acesso direto pelo SDK público Supabase. RLS não substitui os filtros de propriedade da API.
14. **Distribuição.** Vite gera assets estáticos. Express exporta app sem listen para Vercel; `server.ts` oferece execução Node convencional. Frontend e API compartilham origem para simplificar cookies e CSRF.

## Limites conhecidos

Não há paginação, compartilhamento, reservas reais, upload de arquivos, conversão cambial, MFA ou verificação de e-mail. O cadastro não prova a propriedade do endereço; verificação de e-mail deve anteceder funcionalidades que dependam de identidade verificada. Reservas e atividades não validam fuso nem existência do local. As imagens são capas ilustrativas selecionadas por tema e não prometem corresponder ao destino digitado.

A API carrega os itens com as viagens, adequada ao volume inicial; deve evoluir para consultas paginadas. Alterações simultâneas em uma mesma viagem seguem a última gravação; não há edição colaborativa ou versionamento otimista. A aplicação é um MVP funcional, não uma certificação de conformidade legal ou uma operação de produção já provisionada.
