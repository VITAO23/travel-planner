# Padrões de desenvolvimento — Travel Planner

## Escopo e execução

- Preserve o monorepo npm e o lockfile. Node.js 22 LTS, TypeScript estrito.
- Toda interface e mensagem de negócio começa em português brasileiro.
- Trabalhe em incrementos pequenos; não publique nem altere serviços externos sem autorização da tarefa.
- Não modifique `.env` real ou exponha credenciais. Não use banco de produção em testes.

## Arquitetura

- Frontend por funcionalidade em `apps/web/src/features`; componentes reutilizáveis em `components`.
- Rota seleciona middleware e controller; controller valida/traduz HTTP; service aplica regras; repository acessa Prisma.
- Contratos públicos em `packages/shared/src`. Parâmetros internos da API em `apps/api/src/schemas`.
- Mantenha erros centralizados. Nunca devolva stack, hash, JWT ou dados de outra conta.
- Prefira composição e funções pequenas. Não crie interfaces sem uma necessidade real de substituição.

## Dados e segurança

- Valores monetários são inteiros em centavos; não use ponto flutuante para persistência.
- Não some moedas diferentes. Trocas de moeda com registros existentes devem permanecer bloqueadas.
- Datas civis são YYYY-MM-DD; horários são HH:mm locais ao destino.
- Todo acesso a viagem exige filtro de proprietário. A autorização do item depende da viagem e de seu tipo.
- Mutações autenticadas usam cookie HttpOnly, checagem de origem e cabeçalho CSRF.
- Não registre senhas, tokens, e-mails ou conteúdos de requisições em logs.
- Mudanças de schema exigem migração versionada e teste de integração. Não substitua migrações por `db push`.

## Interface

- Labels visíveis, foco visível, navegação por teclado e layout sem rolagem horizontal da página em 375 px.
- Formulários devem bloquear envio duplicado, manter os dados ao falhar e apresentar mensagem acionável.
- Confirme exclusões destrutivas. Modais usam `<dialog>` e restauram foco.
- Demonstração deve continuar identificada e separada de contas reais.
- Não adicione controles que aparentem funcionar sem implementar a ação.

## Verificação

Antes de concluir mudanças de comportamento:

```bash
npm run format:check
npm run lint
npm run typecheck
npm test
npm run build
npm run test:build
```

Execute `npm run test:integration` ao alterar persistência, autenticação ou autorização, com PostgreSQL exclusivo. Testes devem cobrir regras observáveis e acesso entre contas. Revalide visualmente fluxos de interface em desktop e dispositivo móvel. Documente verificações que não puderem ser executadas e seus motivos.
