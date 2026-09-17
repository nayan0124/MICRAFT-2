# Micraft Lead Intelligence Platform

An AI-powered B2B sales intelligence platform that discovers companies, detects software needs (**MES**, **DMS**, or **Courier Management Software**), identifies decision-makers, and powers sales pipelines — built for Micraft Solutions.

> **Data Compliance Guarantee**: Only publicly available, legally accessible business data is stored — no private personal phone numbers or personal emails.

---

## Tech Stack
- **Frontend**: Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, Recharts, Lucide Icons.
- **Backend**: FastAPI, Python 3.11/3.14, SQLAlchemy 2.0, Alembic, Pydantic v2, PostgreSQL / SQLite fallback.
- **Authentication**: JWT tokens (OAuth2 password flow), Password hashing (bcrypt), Role-based authorization (`Admin`, `Sales Owner`).
- **DevOps**: Docker & Docker Compose (`docker-compose.yml` wiring Postgres, Backend, and Frontend).

---

## UI/UX Design System — "Soft Glass"
- **Glassmorphism Structural Surfaces**: Cards, sidebar, modals, and container tables feature frosted glass backdrop blur (`backdrop-blur-2xl`), translucent borders, and soft shadows.
- **Claymorphism Accent Elements**: Primary buttons, badges, and score gauges feature dual light/dark specular embossed shadows and press-down click scale animations.
- **Color Palette**: Primary `#6D5EF3`, Success `#22C55E`, Warning `#F59E0B`, Danger `#EF4444`, Text `#1F2937`, Muted `#6B7280`.

---

## Phase 0 - 3 Features Included

### Phase 0 — Setup & Scaffolding
- Monorepo structure (`/frontend`, `/backend`, `/docs`).
- Shared design tokens in `frontend/lib/tokens.ts` and `frontend/app/globals.css`.
- Docker Compose configuration (`docker-compose.yml`).

### Phase 1 — Design System, Auth & App Shell
- Soft Glass Component Library: `GlassCard`, `ClayButton`, `Badge`, `ScoreGauge`, `SkeletonLoader`, `Toast`.
- Animated App Shell: Morphing Light/Dark mode toggle (`ThemeToggle`), collapsible sidebar navigation, topbar.
- JWT Authentication: Login, current user validation (`/api/v1/auth/me`), protected route wrapper.

### Phase 2 — Core Data Model & Company Discovery
- B2B Company metadata model with search, filters (industry, size, location, software need), and details.
- Database seeding with realistic B2B companies across manufacturing, legal/compliance, logistics, and retail.

### Phase 3 — Product Opportunity Detection (AI Module)
- Rule-based B2B Signal Classifier (`RuleBasedOpportunityClassifier`) analyzing operational keywords to detect:
  - **MES (Manufacturing Execution Systems)**
  - **DMS (Document Management Systems)**
  - **Courier Management Software**
  - **Multiple / Not Relevant**
- Modular classifier interface for easy swap-in of LLM classifiers (e.g. Gemini API).
- Animated `OpportunityBadge` with SVG progress-ring micro-animation displaying detected opportunity and confidence index.

---

## Quick Start (Development with Hot Reload)

### Option A: One-Command Local Dev (Recommended for Windows)
```bash
# Run from repository root:
.\start-dev.ps1
# OR using npm:
npm run dev
```
Both the FastAPI backend (with Uvicorn auto-reload) and the Next.js frontend (with Fast Refresh) start persistently and watch for changes in real time.

### Option B: Docker Compose (Live Hot-Reload Development)
```bash
# Live sync enabled for both frontend and backend
docker compose up
```
- Source code in `./frontend` and `./backend` is mounted live into the containers.
- Next.js runs `npm run dev` with `WATCHPACK_POLLING=true`.
- FastAPI runs `uvicorn app.main:app --reload`.

### Option C: Containerized Production Mode
```bash
docker compose -f docker-compose.prod.yml up --build
```

---

## Service Endpoints & Documentation
- **Frontend UI**: `http://localhost:3000`
- **Backend API**: `http://localhost:8000`
- **Interactive Swagger Docs**: `http://localhost:8000/docs`
- **WebSocket Pipeline**: `ws://localhost:8000/ws/pipeline`

---

## Default Dev Credentials
- **Admin**: `admin@micraft.solutions` / `Micraft2026!Admin`
- **Sales Owner**: `sales@micraft.solutions` / `Micraft2026!Sales`
