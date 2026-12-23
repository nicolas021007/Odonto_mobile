# Decisões — Melo Odontologia

## Fase 1 — Base

- **Monorepo** na raiz do repositório: `backend/`, `frontend/`, `prototipo/`, `docs/`.
- **Backend**: Java 21, Spring Boot 3.4.5, Maven (wrapper). Sem Lombok (preferência por explicitude).
- **Frontend**: React 18.3.1, Vite 6, TypeScript 5.8, Tailwind CSS 3.4.17 (v3 para tokens no `tailwind.config.ts`), npm.
- **Banco**: PostgreSQL 16 (alpine) no Docker Compose. Migrações com Flyway.
- **Docker Compose (dev)**: serviços `banco`, `api`, `web`. O `web` usa Nginx para servir o build e fazer proxy de `/api` para a API (mesmo site, alinhado à estratégia de cookie/CSRF da Fase 2). O prefixo `/api` é removido no proxy, pois os endpoints do Spring Boot são `/api/...` e o front chama `/api/...`.
- **Porta do banco no Compose**: padrão `15432` no host (configurável por `POSTGRES_PORTA`), para evitar conflito com PostgreSQL já existentes na máquina de desenvolvimento.
- **Fontes**: Inter, Plus Jakarta Sans e JetBrains Mono hospedadas localmente (`frontend/src/assets/fonts/`, formato woff2, licença OFL). Sem CDN.
- **Cores/tokens**: definidos em `tailwind.config.ts` conforme identidade do protótipo.
- **Flyway V1**: cria tabelas base das entidades principais (usuarios, pacientes, profissionais, procedimentos, agendamentos, relatorios, mensagens, clinica). Regras de conflito por duração ficam no serviço (Fase 3).
- **Segurança**: configuração mínima apenas para subir a aplicação na Fase 1; endurecimento completo (HSTS, CSP, CSRF, cookies, rate limit, autorização por propriedade) na Fase 2.
- **Protótipo**: `prototipo/index.html` é referência somente-leitura; não copiar HTML bruto.
