# SEGURANCA.md — Melo Odontologia

Este documento registra como os requisitos de segurança (seção 5 do prompt) são atendidos.
Status atual: **Fase 2 enxuta (demonstração)** — autenticação funcional, perfis e cabeçalhos básicos; itens de endurecimento estão listados como **PENDENTE** ao fim.

## Checklist

| Requisito | Status | Onde / observação |
|---|---|---|
| 5.1 HTTPS/TLS + HSTS | Parcial | HSTS emitido pela API quando a requisição chega via HTTPS/`X-Forwarded-Proto`; `Secure` no cookie em produção (`__Host-melo_sessao`). TLS do proxy/banco em produção: **PENDENTE** (Fase 6). |
| 5.2 Proteção XSS | Em andamento | Sem `dangerouslySetInnerHTML`, sem HTML montado de entrada do usuário; CSP restritiva (exceto `style-src 'unsafe-inline'` na demo, **PENDENTE** endurecer), validação Bean Validation + Zod. |
| 5.3 Cabeçalhos de segurança | Implementado (básico) | `CabecalhosSegurancaFilter` + `nginx.conf`: CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, `Cache-Control: no-store` em `/api/**`. Testes automatizados. |
| 5.4 Autenticação/sessão | Implementado (enxuto) | Cookie opaco `melo_sessao` / `__Host-melo_sessao` (`HttpOnly`, `SameSite=Lax`, `Secure` em prod), hash SHA-256 em `sessoes_usuario`, `SessionCreationPolicy.STATELESS` (sem `JSESSIONID`), BCrypt(12), CSRF via `XSRF-TOKEN` + `CsrfCookieFilter`, expiração/logout, `@PreAuthorize`/`RotaProtegida` por perfil e `AutorizacaoService` para propriedade do recurso. Rate limiting, bloqueio e lista de senhas comuns: **PENDENTE**. |
| 5.5 Validação/segredos | Implementado (básico) | Bean Validation + regras no serviço; senha 8–64; sem segredos no Git/front; seed de demo só com variáveis de ambiente; logs sem CPF/senha/token/conteúdo clínico. CORS explícito: **PENDENTE** (front e API no mesmo site via proxy). |
| 5.6 Dependências/fluxo | Em andamento | Versões fixadas (lockfile/pom), `npm audit` executado por fase. Dependabot e OWASP Dependency-Check: **PENDENTE**. |

## Autenticação (Fase 2 enxuta)

- Fluxo: o front chama `GET /api/autenticacao/me` ao abrir, o que emite o cookie não-HttpOnly `XSRF-TOKEN` (`CsrfCookieFilter`); todo POST envia `X-XSRF-TOKEN` lido desse cookie.
- `POST /api/autenticacao/cadastro` cria apenas `PACIENTE`; UUID gerado no serviço; senha BCrypt(12).
- `POST /api/autenticacao/entrar` valida senha com hash fictício em caso de e-mail inexistente (resposta 401 genérica: `E-mail ou senha inválidos.`).
- Sessão: token aleatório de 32 bytes em cookie `HttpOnly`; apenas SHA-256 do token é persistido em `sessoes_usuario`. Expira em 480 min e é invalidada em `POST /api/autenticacao/sair`.
- Perfis: `PACIENTE` e `DENTISTA` (`ROLE_PACIENTE`, `ROLE_DENTISTA`). `RotaProtegida` redireciona sem sessão para `/entrar-<perfil>` e bloqueia acesso ao perfil errado; `AutorizacaoService.verificarPropriedade` está disponível para as Fases 3/4.
- Seed de demonstração (`SeedDemoService`): roda em **qualquer perfil** somente se `MELO_DEMO_SENHA_DENTISTA` **e** `MELO_DEMO_SENHA_PACIENTE` estiverem definidas. E-mails fictícios padrão `dentista@demo.meloodontologia.com` e `paciente@demo.meloodontologia.com` (sobrescrevíveis); senhas nunca entram no Git nem em logs.

## PENDENTE (endurecimento posterior)

- Rate limiting no login, cadastro e chat.
- Bloqueio temporário de conta e lista de senhas comuns.
- Limpeza agendada de sessões expiradas/invalidadas.
- Dependabot/Renovate e OWASP Dependency-Check concluído.
- mkcert/TLS local, `sslmode=require` no PostgreSQL e HSTS avançado (`preload`) em produção.
- Endurecer CSP removendo `style-src 'self' 'unsafe-inline'` (usado nesta etapa de demo) e definir CORS com origens explícitas se API e front estiverem em domínios distintos.
- Suíte extensa de testes de segurança (CSRF negado, sessão expirada, acesso cruzado entre pacientes, headers em todos os statuses).

## Evidências por fase

- **Fase 1**: estrutura base criada; build/testes executados (front: lint, Vitest, Vite build; back: `mvn clean test` com Testcontainers/PostgreSQL e `mvn clean package`; Compose saudável). `npm audit` apontou 6 vulnerabilidades em dependências de teste/desenvolvimento (`vitest`, `jsdom`, `tinypool`, `zod`) com correção somente em *major*; avaliar na Fase 6. OWASP Dependency-Check não concluiu (depende de base NVD).
- **Fase 2 enxuta**: `V3__criar_tabelas_autenticacao.sql`, `SessaoAutenticacaoFilter`, `CsrfCookieFilter`, `CabecalhosSegurancaFilter`, `SecurityConfig` STATELESS + `HttpStatusEntryPoint(UNAUTHORIZED)`, `AutenticacaoController`/Service, `AutorizacaoService`, `SeedDemoService`, telas de escolha de perfil/entrada/cadastro, `clienteHttp` com CSRF e `nginx.conf` com CSP + `Permissions-Policy`. Correção de consistência: proxy preserva `/api` de ponta a ponta (Vite e Nginx). Verificações: back `mvn test` 10/10 + `mvn package` OK; front `lint` sem avisos, Vitest 3/3, `build` OK, `npm audit --omit=dev` aponta 1 alta em `zod <4.6.6` (correção major, avaliar na Fase 6); Compose saudável com fluxo real via proxy (`GET /me` → `XSRF-TOKEN`, `POST /entrar` 200 com `melo_sessao` HttpOnly/SameSite=Lax, `GET /me` 200, `POST /sair` 204, `GET /me` 401, cabeçalhos de segurança presentes).
