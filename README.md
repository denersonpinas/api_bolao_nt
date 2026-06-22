# API Bolão - Copa do Mundo 2026

API REST em Node.js + TypeScript para o sistema de bolão da Copa do Mundo 2026.

## Tecnologias

- **Node.js** + **TypeScript**
- **Express** — framework HTTP
- **TypeORM** + **PostgreSQL** — banco de dados
- **Google Auth Library** — autenticação via Google
- **JWT** — tokens de acesso (Bearer)
- **node-cron** — sincronização automática às 6h
- **Zod** — validação de dados
- **Docker** + **Docker Compose** — containerização

---

## Configuração

### 1. Variáveis de ambiente

Copie `.env` e preencha os valores:

```env
PORT=3000
NODE_ENV=development

DB_HOST=localhost
DB_PORT=5432
DB_NAME=bolao_db
DB_USER=postgres
DB_PASSWORD=postgres

JWT_SECRET=sua-chave-secreta-forte
JWT_EXPIRES_IN=7d

GOOGLE_CLIENT_ID=seu-client-id.apps.googleusercontent.com

FOOTBALL_API_KEY=sua-chave-football-data
```

### 2. Obtendo as chaves

#### Google OAuth Client ID
1. Acesse [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Crie um projeto → "Criar credenciais" → "ID do cliente OAuth 2.0"
3. Tipo: **Aplicativo da Web**
4. Adicione a origem do seu frontend em "Origens JavaScript autorizadas"
5. Copie o **ID do cliente** para `GOOGLE_CLIENT_ID`

#### Football Data API (gratuita)
1. Crie conta em [football-data.org](https://www.football-data.org/client/register)
2. O plano **gratuito** já dá acesso à Copa do Mundo (WC)
3. Copie a chave de API para `FOOTBALL_API_KEY`

---

## Rodando com Docker (recomendado)

```bash
# Sobe PostgreSQL + API
docker compose up --build

# Apenas o banco (para desenvolvimento local)
docker compose up postgres
```

## Rodando localmente

```bash
npm install
npm run dev
```

---

## Endpoints

### Autenticação

#### `POST /api/auth/google`
Autentica com o token do Google e retorna um JWT.

**Body:**
```json
{
  "credential": "<google-id-token>"
}
```

**Response:**
```json
{
  "token": "eyJhbGci...",
  "user": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@gmail.com",
    "picture": "https://..."
  }
}
```

---

### Jogos

> Todos os endpoints abaixo exigem o header:
> `Authorization: Bearer <token>`

#### `GET /api/games`
Retorna todos os jogos da Copa 2026 com resumo.

**Response:**
```json
{
  "games": [
    {
      "id": "uuid",
      "date": "2026-06-11T20:00:00.000Z",
      "stage": "GROUP_STAGE",
      "group": "GROUP_A",
      "matchday": 1,
      "homeTeam": {
        "name": "Mexico",
        "flag": "https://crests.football-data.org/..."
      },
      "awayTeam": {
        "name": "Argentina",
        "flag": "https://crests.football-data.org/..."
      },
      "finished": true,
      "result": {
        "home": 1,
        "away": 2
      }
    }
  ],
  "summary": {
    "total": 104,
    "played": 32,
    "remaining": 72
  }
}
```

#### `POST /api/games/sync`
Força a sincronização manual dos dados da Copa (atualização automática ocorre às 6h diariamente).

---

## Fluxo de autenticação no frontend

```javascript
// 1. Após login com Google, você recebe o credential (ID token)
const { credential } = googleResponse;

// 2. Envie para nossa API
const response = await fetch('/api/auth/google', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ credential }),
});

const { token } = await response.json();

// 3. Armazene o token e use em todas as requisições
localStorage.setItem('token', token);

// 4. Uso nas próximas requisições
const games = await fetch('/api/games', {
  headers: { Authorization: `Bearer ${token}` },
});
```

---

## Estrutura do projeto

```
src/
├── config/          # Configurações (banco, variáveis de ambiente)
├── controllers/     # Recebem requisições e retornam respostas
├── dtos/            # Schemas de validação de entrada (Zod)
├── entities/        # Modelos TypeORM (tabelas do banco)
├── middlewares/     # Autenticação Bearer, tratamento de erros
├── repositories/    # Acesso ao banco de dados
├── routes/          # Definição dos endpoints
├── services/        # Regras de negócio
└── server.ts        # Ponto de entrada
```
