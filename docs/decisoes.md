# Decisões — Melo Odontologia

## Fase 1 — Base

- **Monorepo** na raiz do repositório: `backend/`, `frontend/`, `prototipo/`, `docs/`.
- **Backend**: Java 21, Spring Boot 3.4.5, Maven (wrapper). Sem Lombok (preferência por explicitude).
- **Frontend**: React 18.3.1, Vite 6, TypeScript 5.8, Tailwind CSS 3.4.17 (v3 para tokens no `tailwind.config.ts`), npm.
- **Banco**: PostgreSQL 16 (alpine) no Docker Compose. Migrações com Flyway.
- **Docker Compose (dev)**: serviços `banco`, `api`, `web`. O `web` usa Nginx para servir o build e fazer proxy de `/api` para a API (mesmo site, alinhado à estratégia de cookie/CSRF da Fase 2). O prefixo `/api` é **preservado** de ponta a ponta (correção aplicada na Fase 2; a Fase 1 o removia, o que conflitava com os `RequestMapping("/api/...")` e com o `SecurityConfig`).
- **Porta do banco no Compose**: padrão `15432` no host (configurável por `POSTGRES_PORTA`), para evitar conflito com PostgreSQL já existentes na máquina de desenvolvimento.
- **Fontes**: Inter, Plus Jakarta Sans e JetBrains Mono hospedadas localmente (`frontend/src/assets/fonts/`, formato woff2, licença OFL). Sem CDN.
- **Cores/tokens**: definidos em `tailwind.config.ts` conforme identidade do protótipo.
- **Flyway V1**: cria tabelas base das entidades principais (usuarios, pacientes, profissionais, procedimentos, agendamentos, relatorios, mensagens, clinica). Regras de conflito por duração ficam no serviço (Fase 3).
- **Segurança**: configuração mínima apenas para subir a aplicação na Fase 1; endurecimento completo (HSTS, CSP, CSRF, cookies, rate limit, autorização por propriedade) na Fase 2.
- **Protótipo**: `prototipo/index.html` é referência somente-leitura; não copiar HTML bruto.

## Fase 2 — Autenticação enxuta (demonstração)

- **Sessão opaca**: cookie `melo_sessao` (dev) / `__Host-melo_sessao` (produção, `Secure`), `HttpOnly`, `SameSite=Lax`, 480 min. Apenas o hash SHA-256 do token é salvo em `sessoes_usuario` (Flyway `V3`). `SessionCreationPolicy.STATELESS`: nenhum `JSESSIONID`.
- **Filtro de sessão**: `SessaoAutenticacaoFilter` lê o cookie, calcula SHA-256 via `SessaoService`, busca sessão ativa (`@EntityGraph("usuario")` para evitar `LazyInitializationException`) e popula o `SecurityContext` com `ROLE_<PERFIL>`.
- **CSRF para SPA**: `CookieCsrfTokenRepository.withHttpOnlyFalse()` + `CsrfTokenRequestAttributeHandler` não-XOR + `CsrfCookieFilter` (registrado logo após `CsrfFilter`), o que emite `XSRF-TOKEN` legível ao front. O valor do header `X-XSRF-TOKEN` é idêntico ao do cookie. O front chama `GET /api/autenticacao/me` ao abrir para garantir o cookie antes do primeiro POST.
- **Respostas de erro**: `HttpStatusEntryPoint(UNAUTHORIZED)` garante 401 para não autenticado (em vez de 403 padrão quando formLogin/httpBasic estão desabilitados); `GlobalExceptionHandler` padroniza 401/403/400/500 sem stack trace.
- **Senhas**: BCrypt(12), 8–64 caracteres, hash fictício fixo para equalizar tempo de resposta em e-mail inexistente. UUID gerado na camada de serviço.
- **Seed de demo**: `SeedDemoService` roda em qualquer perfil apenas se `MELO_DEMO_SENHA_DENTISTA` e `MELO_DEMO_SENHA_PACIENTE` estiverem definidas; e-mails fictícios padrão; senhas não versionadas nem logadas.
- **Cabeçalhos**: `CabecalhosSegurancaFilter` (API) e `nginx.conf` (web) emitem CSP, XFO DENY, nosniff, Referrer-Policy, Permissions-Policy; HSTS quando HTTPS. `style-src 'self' 'unsafe-inline'` mantido temporariamente para a demo e listado como PENDENTE em `SEGURANCA.md`.
- **Front-end**: rotas protegidas por perfil (`RotaProtegida`), TanStack Query para `/me`, React Hook Form + Zod nos formulários, toasts no lugar de `alert()`, nenhuma chamada HTTP direta em componente (`services/`).
