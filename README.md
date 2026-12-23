# Melo Odontologia

Aplicação web/mobile para agendamento e gestão da clínica **Melo Odontologia** (Aracaju/SE).

Monorepo com:
- `backend/`: API REST em Java 21 + Spring Boot 3
- `frontend/`: React 18 + Vite + TypeScript + Tailwind CSS
- `prototipo/`: referência visual (somente leitura)
- `docs/`: decisões e documentação

## Pré-requisitos
- Java 21 (JDK)
- Node.js 22+ e npm 10+
- Docker e Docker Compose (para banco e execução containerizada)
- Git

## Estrutura
A estrutura segue o padrão definido em `AGENTS.md` (camada → funcionalidade). Veja `docs/decisoes.md`.

## Configuração de ambiente
1. Copie o arquivo de exemplo:
   ```bash
   cp .env.example .env
   ```
2. Ajuste os valores locais no `.env` (o arquivo `.env` **não é versionado**).
3. Nunca coloque segredos em variáveis `VITE_*` (elas são públicas no front-end).

## Rodando em desenvolvimento

### Banco (Docker)
```bash
docker compose up -d banco
```

### Backend
```bash
cd backend
./mvnw spring-boot:run -Dspring-boot.run.profiles=dev
```
API: `http://localhost:8080` (health: `/actuator/health`).

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Web: `http://localhost:5173` (proxy `/api` -> `http://localhost:8080`).

## Rodando com Docker Compose (api + web + banco)
```bash
cp .env.example .env
docker compose up --build -d
```
- Web: `http://localhost:3000`
- API: `http://localhost:8080`
- Banco: `localhost:15432` (porta configurável via `POSTGRES_PORTA` no `.env`; padrão 15432 para evitar conflito com outros PostgreSQL locais)

## Testes
Backend (requer Docker para Testcontainers):
```bash
cd backend
./mvnw clean test
```

Frontend:
```bash
cd frontend
npm run test -- --run
npm run lint
npm run build
```

## Migrações
As migrações Flyway ficam em `backend/src/main/resources/db/migration/`.
- Migrações aplicadas **nunca** são editadas; crie uma nova versão `V{N}__descricao.sql`.

## Segurança
Veja `SEGURANCA.md` para o status de atendimento dos requisitos de segurança.

## Fases do projeto
1. **Base** (atual): estrutura, Docker, Flyway, tokens de design, logo e fontes locais.
2. Segurança e autenticação.
3. Fluxos do paciente.
4. Fluxos do dentista.
5. Responsividade e acessibilidade.
6. Endurecimento final e deploy.
