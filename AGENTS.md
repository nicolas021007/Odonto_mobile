# AGENTS.md — Regras do projeto Melo Odontologia

## Princípios
- Trabalhar **uma fase por vez**. Ao fim de cada fase: rodar build e testes, listar mudanças e parar.
- Antes de criar qualquer arquivo novo, mostrar a árvore de pastas que será alterada.
- Não instalar dependências, não rodar comandos destrutivos e não alterar configuração de segurança sem explicar o motivo antes.
- Não expor segredos. Nunca commitar `.env`, chaves, `target/`, `node_modules/` ou `dist/`.

## Stack
- Front-end: React 18 + Vite + TypeScript + React Router + Tailwind CSS. Dados com TanStack Query; formulários com React Hook Form + Zod.
- Back-end: Java 21, Spring Boot 3.x, Spring Web/Security/Data JPA/Bean Validation. PostgreSQL + Flyway.
- Testes: JUnit 5 + Mockito + Testcontainers (back); Vitest + Testing Library (front).
- Infra dev: Docker Compose (api, web, banco).

## Arquitetura (obrigatória)
- Monorepo: `backend/`, `frontend/`, `prototipo/` (somente leitura), `docs/`.
- Backend em camadas por funcionalidade: `controller/`, `service/`, `repository/`, `domain/`, `dto/`, `mapper/` (pacote base `br.com.meloodontologia`).
- Fluxo: `controller → service → repository → domain`. Controller nunca chama repository.
- UUID gerado na **camada de serviço**. Entidade JPA nunca exposta na API (usar DTOs).
- Erros centralizados em `@RestControllerAdvice` (formato único, sem stack trace/detalhes internos).

## Convenções
- Nomes de classes, métodos, variáveis, tabelas e endpoints em **português**; sufixos de camada em inglês (`Controller`, `Service`, `Repository`, `Request`, `Response`, etc.).
- Tabelas/colunas em `snake_case`; endpoints em minúsculas no plural (`/api/agendamentos`).
- Migrações Flyway imutáveis: criar nova versão, nunca editar aplicada.
- Nova funcionalidade = conjunto completo (controller, service, repository, domain, dto, mapper, teste).

## Segurança (obrigatória)
- HTTPS/TLS em produção + HSTS. API e banco com TLS em produção.
- Sem `dangerouslySetInnerHTML`. Sem HTML montado a partir de entrada do usuário.
- Cabeçalhos: CSP restritiva, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`.
- Sessão em cookie `HttpOnly`, `Secure`, `SameSite=Lax` (prefixo `__Host-`). Sem token em `localStorage`/`sessionStorage`.
- CSRF ativo. Senha com BCrypt/Argon2. Rate limiting no login/cadastro/chat.
- Autorização por perfil (`PACIENTE`, `DENTISTA`) + verificação de propriedade do recurso.
- Validação no servidor (Bean Validation) + regras no serviço. CORS com origens explícitas.
- Sem segredos no front/Git. Logs sem CPF, senha, token ou conteúdo clínico.

## Front-end
- Mobile-first (390 px base), alvos de toque >= 44 px, safe-area, acessibilidade AA.
- Fontes locais (sem CDN). Ícones SVG (lucide-react). Sem `alert()` (usar toasts).
- Nenhuma chamada HTTP dentro de componente (usar `services/`).

## Git
- Branches: `main`, `develop`, `feature/...`, `fix/...`.
- Commits Conventional Commits em português (`feat: ...`, `fix: ...`, `test: ...`, `chore: ...`).
- PR por etapa com descrição e resultado dos testes.
