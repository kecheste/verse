# Verse — Collaborative Songwriting Platform

A full-stack monorepo powered by [Turborepo](https://turbo.build/repo).

## Structure

```
verse/
├── frontend/   — Vite + TanStack Start + React 19 + Tailwind v4
└── backend/    — NestJS + Mongoose + BullMQ
```

## Getting Started

### Prerequisites
- Node.js ≥ 20
- Yarn 1.x (`npm i -g yarn`)

### Install dependencies (all workspaces)
```bash
yarn install
```

### Run both apps in parallel (dev mode)
```bash
yarn dev
```

This uses **Turborepo** to start `frontend` and `backend` concurrently with a unified terminal UI.

### Run individually
```bash
# Frontend only
yarn workspace verse-frontend dev

# Backend only
yarn workspace verse-backend dev
```

### Other commands
```bash
yarn build   # build all workspaces
yarn lint    # lint all workspaces
yarn test    # test all workspaces
```
