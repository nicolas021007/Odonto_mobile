# SEGURANCA.md — Melo Odontologia

Este documento registra como os requisitos de segurança (seção 5 do prompt) são atendidos.
Status inicial: **Fase 1 (base)** — estrutura preparada; endurecimento completo nas fases 2 e 6.

## Checklist

| Requisito | Status | Onde / observação |
|---|---|---|
| 5.1 HTTPS/TLS + HSTS | Pendente (Fase 2/6) | Produção só HTTPS; HSTS configurado no proxy/API. Em dev, documentar mkcert/proxy. |
| 5.2 Proteção XSS | Em andamento | Sem `dangerouslySetInnerHTML`. CSP restritiva planejada. Validação de tamanho no backend. |
| 5.3 Cabeçalhos de segurança | Pendente (Fase 2) | CSP, XFO DENY, nosniff, Referrer-Policy, Permissions-Policy, no-store em autenticadas. Teste automatizado na Fase 2. |
| 5.4 Autenticação/sessão | Pendente (Fase 2) | Cookie `HttpOnly`/`Secure`/`SameSite`, CSRF, BCrypt/Argon2, rate limit, expiração/logout, `@PreAuthorize` + verificação de propriedade. |
| 5.5 Validação/segredos | Em andamento | Bean Validation + regras no serviço. CORS explícito. Sem segredos no Git/front. `.env.example` sem valores reais. |
| 5.6 Dependências/fluxo | Em andamento | Versões fixadas (lockfile/pom). `npm audit` e verificação Java ao fim de cada fase. Dependabot/Renovate a configurar. |

## Notas da Fase 1
- `.env` ignorado pelo Git; `.env.example` sem segredos.
- Fontes hospedadas localmente (sem CDN) para compatibilidade com CSP `self`.
- `SecurityConfig` inicial mínima para permitir healthcheck em dev; **não** é configuração final. Endurecimento na Fase 2.
- Nenhum segredo em código-fonte ou variáveis `VITE_*`.

## Evidências por fase
- **Fase 1**: estrutura base criada; build/testes executados (front: lint, Vitest, Vite build; back: `mvn clean test` com Testcontainers/PostgreSQL e `mvn clean package`; Compose: `banco`, `api`, `web` saudáveis). `npm audit` apontou 6 vulnerabilidades em dependências de teste/desenvolvimento (`vitest`, `jsdom`, `tinypool`, `zod`) com correção somente em versões *major*; avaliar atualização controlada na Fase 6 (ou antes, se aprovado). Verificação OWASP Dependency-Check ainda não concluída nesta fase (depende de base NVD); agendada para o endurecimento final.
- Fase 2+: preencher com arquivos e testes específicos.
