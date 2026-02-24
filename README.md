# Restaurant ERP V3.5 BI Enterprise

A complete full-stack starter for Restaurant ERP with frontend operations console, backend APIs, and PostgreSQL-ready data models.

## Tech stack

- **Frontend:** React + Vite + TypeScript
- **Backend:** Express + TypeScript
- **Database:** PostgreSQL (Neon compatible) via Drizzle ORM
- **Validation:** Zod schemas generated from Drizzle

## Run application (frontend + backend)

```bash
npm install
npm run dev
```

The app serves both API and UI from the same server on `PORT` (default `5000`).

## Database management

1. Configure environment variable:

```bash
export DATABASE_URL="postgres://..."
```

2. Push the latest schema:

```bash
npm run db:push
```

3. Seed baseline demo data (optional):

```bash
curl -X POST http://localhost:5000/api/bootstrap/seed
```

If `DATABASE_URL` is not provided, the app automatically runs with in-memory storage for local development.

## Build for production

```bash
npm run check
npm run build
npm run start
```

## Implemented APIs

- `GET /api/health`
- `GET /api/bootstrap`
- `POST /api/bootstrap/seed`
- List/Create endpoints for:
  - `/api/menu/categories`
  - `/api/menu/items`
  - `/api/customers`
  - `/api/orders`
  - `/api/reservations`
  - `/api/staff`
  - `/api/tasks`
