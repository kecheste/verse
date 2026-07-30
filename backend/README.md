# Verse API

Collaborative songwriting platform backend built with NestJS 11.

## Phase 1 (current)

- NestJS 11 + TypeScript
- MongoDB (Mongoose)
- JWT authentication (access + refresh tokens)
- Users module
- Swagger docs
- Pino structured logging
- Helmet, CORS, compression, rate limiting
- Docker Compose (MongoDB, Redis, MinIO, Mailpit)

## Quick start

```bash
# Install dependencies
yarn install

# Copy environment file
cp .env.example .env

# Start infrastructure
docker compose up -d mongo redis minio mailpit

# Run API in dev mode
yarn start:dev
```

API: `http://localhost:3000/api/v1`  
Swagger: `http://localhost:3000/docs`  
Mailpit UI: `http://localhost:8025`

## API routes

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api/v1/health` | Public | Health check |
| POST | `/api/v1/auth/register` | Public | Register |
| POST | `/api/v1/auth/login` | Public | Login |
| POST | `/api/v1/auth/refresh` | Public | Refresh tokens |
| POST | `/api/v1/auth/logout` | Required | Logout |
| POST | `/api/v1/auth/forgot-password` | Public | Request reset |
| POST | `/api/v1/auth/reset-password` | Public | Reset password |
| POST | `/api/v1/auth/verify-email` | Public | Verify email |
| GET | `/api/v1/users/me` | Required | Get profile |
| PATCH | `/api/v1/users/me` | Required | Update profile |
| POST | `/api/v1/users/me/change-password` | Required | Change password |

## Scripts

```bash
yarn build        # Compile
yarn start:dev    # Dev with watch
yarn lint         # ESLint
yarn test         # Unit tests
yarn test:e2e     # E2E tests
```
